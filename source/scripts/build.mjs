/**
 * LIMPOPO SWIM build.
 *
 *   node scripts/build.mjs            → dist/site (static hosting) + dist/artifact (single-page publish)
 *   node scripts/build.mjs --serve    → build, serve dist/site on http://localhost:5173, rebuild on change
 *
 * Env: SITE_URL=https://swim.example.kz enables canonical, Open Graph URLs,
 * robots.txt sitemap line and sitemap.xml.
 *
 * Pipeline: Tailwind v4 (compile API) → esbuild (TypeScript + React, minified)
 * → React pre-render to static HTML (SEO, instant first paint) → hydrate.
 */
import * as esbuild from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');
const tmp = path.join(dist, '.tmp');
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');

const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400..600&family=Onest:wght@400..700&family=Roboto+Flex:wdth,wght@100..151,500..1000&display=swap';

const META = {
  title: 'LIMPOPO SWIM',
  description:
    'LIMPOPO SWIM — экипировка для плавания от LIMPOPO SPORT: очки, шапочки, стартовые костюмы, ласты, инвентарь и сумки. Таблицы размеров Speedo и онлайн-подбор размера стартового костюма.',
  themeColor: '#0a2c66',
};

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0a2c66"/><path d="M10 26c6-5 12-5 18 0s12 5 18 0 8-4 8-4M10 40c6-5 12-5 18 0s12 5 18 0 8-4 8-4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
  );

/* ───────────────────────── helpers ───────────────────────── */

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const tailwindDir = path.resolve(path.dirname(fileURLToPath(import.meta.resolve('tailwindcss'))), '..');

async function buildCss() {
  const input = fs.readFileSync(path.join(src, 'styles.css'), 'utf8');
  const compiler = await compile(input, {
    base: src,
    loadStylesheet: async (id, base) => {
      const file =
        id === 'tailwindcss'
          ? path.join(tailwindDir, 'index.css')
          : id.startsWith('tailwindcss/')
            ? path.join(tailwindDir, id.slice('tailwindcss/'.length))
            : path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: fs.readFileSync(file, 'utf8') };
    },
  });
  // Candidate scan: every token in the sources; Tailwind ignores non-classes.
  const tokens = new Set();
  for (const f of walk(src).filter((f) => /\.(tsx?|css)$/.test(f))) {
    for (const raw of fs.readFileSync(f, 'utf8').split(/[\s"'`]+/)) {
      if (!raw) continue;
      tokens.add(raw);
      const trimmed = raw.replace(/^[{(<>$]+|[})>;,]+$/g, '');
      if (trimmed && trimmed !== raw) tokens.add(trimmed);
    }
  }
  const css = compiler.build([...tokens]);
  const { code } = await esbuild.transform(css, { loader: 'css', minify: true });
  return code;
}

const shared = {
  bundle: true,
  jsx: 'automatic',
  loader: { '.webp': 'file', '.png': 'file' },
  assetNames: 'assets/[name]-[hash]',
  publicPath: '.',
  logLevel: 'warning',
};

async function buildJs() {
  const client = await esbuild.build({
    ...shared,
    entryPoints: [path.join(src, 'main.tsx')],
    outdir: tmp,
    format: 'iife',
    minify: true,
    target: ['es2020', 'safari15'],
    define: { 'process.env.NODE_ENV': '"production"' },
    legalComments: 'none',
    metafile: true,
  });
  const server = await esbuild.build({
    ...shared,
    entryPoints: [path.join(src, 'entry-server.tsx')],
    outdir: tmp,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  void server;
  const js = fs.readFileSync(path.join(tmp, 'main.js'), 'utf8');
  const { render } = await import(pathToFileURL(path.join(tmp, 'entry-server.js')).href + `?t=${Date.now()}`);
  return { js, appHtml: render(), meta: client.metafile };
}

const escScript = (s) => s.replace(/<\/(script)/gi, '<\\/$1');
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function headTags({ full }) {
  const tags = [
    `<title>${META.title}</title>`,
    `<meta name="description" content="${escAttr(META.description)}">`,
    `<meta name="claude:viewport-fit-sides" content="cover">`,
    `<meta name="theme-color" content="${META.themeColor}">`,
    `<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `<link rel="stylesheet" href="${FONTS_HREF}">`,
  ];
  if (!full) return tags;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'LIMPOPO SWIM',
    inLanguage: 'ru',
    description: META.description,
    publisher: { '@type': 'Organization', name: 'LIMPOPO SPORT' },
    ...(SITE_URL ? { url: SITE_URL + '/' } : {}),
  };
  tags.push(
    `<meta name="robots" content="index, follow">`,
    `<link rel="icon" href="${FAVICON}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="ru_RU">`,
    `<meta property="og:site_name" content="LIMPOPO SPORT">`,
    `<meta property="og:title" content="LIMPOPO SWIM — Swimming Collection">`,
    `<meta property="og:description" content="${escAttr(META.description)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  );
  if (SITE_URL) {
    tags.push(
      `<link rel="canonical" href="${SITE_URL}/">`,
      `<meta property="og:url" content="${SITE_URL}/">`,
      `<meta property="og:image" content="${SITE_URL}/og-image.png">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
    );
  }
  tags.push(`<script type="application/ld+json">${escScript(JSON.stringify(ld))}</script>`);
  return tags;
}

function page({ full, css, js, appHtml }) {
  const head = headTags({ full }).join('\n');
  const body = `<div id="root">${appHtml}</div>\n<script>${escScript(js)}</script>`;
  if (!full) {
    // Published page: the host adds the document skeleton.
    return `${head}\n<style>${css}</style>\n${body}\n`;
  }
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${head}
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>
`;
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) fs.copyFileSync(path.join(from, f), path.join(to, f));
}

/* ───────────────────────── build ───────────────────────── */

async function build() {
  const t0 = Date.now();
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });

  const [css, { js, appHtml }] = await Promise.all([buildCss(), buildJs()]);

  for (const target of ['site', 'artifact']) {
    const out = path.join(dist, target);
    fs.mkdirSync(out, { recursive: true });
    let html = page({ full: target === 'site', css, js, appHtml });
    if (target === 'artifact') {
      // The published single page embeds its images, so nothing depends on side files.
      const assetDir = path.join(tmp, 'assets');
      for (const f of fs.existsSync(assetDir) ? fs.readdirSync(assetDir) : []) {
        const mime = f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : 'application/octet-stream';
        const uri = `data:${mime};base64,${fs.readFileSync(path.join(assetDir, f)).toString('base64')}`;
        html = html.split(`./assets/${f}`).join(uri);
      }
    } else {
      copyDir(path.join(tmp, 'assets'), path.join(out, 'assets'));
    }
    fs.writeFileSync(path.join(out, 'index.html'), html);
  }

  const site = path.join(dist, 'site');
  fs.copyFileSync(path.join(src, 'assets', 'og-image.png'), path.join(site, 'og-image.png'));
  fs.writeFileSync(path.join(site, 'robots.txt'), `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`);
  if (SITE_URL) {
    fs.writeFileSync(
      path.join(site, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_URL}/</loc></url></urlset>\n`,
    );
  }
  fs.writeFileSync(path.join(site, '.nojekyll'), '');
  fs.rmSync(tmp, { recursive: true, force: true });

  const kb = (f) => (fs.statSync(f).size / 1024).toFixed(1) + ' KB';
  console.log(`built in ${Date.now() - t0} ms`);
  console.log('  dist/site/index.html     ', kb(path.join(site, 'index.html')));
  console.log('  dist/artifact/index.html ', kb(path.join(dist, 'artifact', 'index.html')));
  console.log('  css', (css.length / 1024).toFixed(1), 'KB · js', (js.length / 1024).toFixed(1), 'KB');
}

await build();

if (process.argv.includes('--serve')) {
  const site = path.join(dist, 'site');
  const types = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.txt': 'text/plain', '.xml': 'application/xml' };
  http
    .createServer((req, res) => {
      const url = decodeURIComponent((req.url || '/').split('?')[0]);
      const file = path.join(site, url.endsWith('/') ? url + 'index.html' : url);
      if (!file.startsWith(site) || !fs.existsSync(file)) {
        res.writeHead(404).end('Not found');
        return;
      }
      res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    })
    .listen(5173, () => console.log('serving http://localhost:5173'));
  let timer;
  fs.watch(src, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => build().catch((e) => console.error(e.message)), 150);
  });
}
