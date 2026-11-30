import { useEffect, useRef } from 'react';

/**
 * Live top-down racing lane: pool tiles, the black floor stripe with its T,
 * and moving caustic light. Renders at reduced resolution, pauses off-screen,
 * draws a single still frame for reduced-motion users. If WebGL is missing the
 * section's CSS gradient stays visible.
 */
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uStripe;
uniform float uEnd;
#define TAU 6.28318530718

float caustic(vec2 uv, float time){
  vec2 p = mod(uv * TAU, TAU) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float t = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 st = vec2(uv.x * aspect, uv.y);
  float t = uTime * 0.32 + 23.0;

  vec2 wob = vec2(sin(st.y * 11.0 + t * 1.4), cos(st.x * 9.0 + t * 1.2)) * 0.0045;
  vec2 q = st + wob;

  vec3 deep = vec3(0.012, 0.086, 0.215);
  vec3 mid  = vec3(0.035, 0.196, 0.447);
  vec3 col = mix(deep, mid, clamp(uv.y * 0.75 + uv.x * 0.35, 0.0, 1.0));

  // pool tiles
  float tile = 0.075;
  vec2 g = abs(fract(q / tile) - 0.5);
  float grout = smoothstep(0.465, 0.5, max(g.x, g.y));
  col = mix(col, col * 0.78, grout * 0.55);

  // floor stripe + T
  float halfW = 0.034;
  float endX = aspect - uEnd;
  float stripe = (1.0 - smoothstep(halfW, halfW + 0.006, abs(q.y - uStripe))) * (1.0 - smoothstep(endX, endX + 0.006, q.x));
  float tbar = (1.0 - smoothstep(halfW, halfW + 0.006, abs(q.x - endX))) * (1.0 - smoothstep(0.15, 0.156, abs(q.y - uStripe)));
  float mark = max(stripe, tbar);
  col = mix(col, vec3(0.015, 0.03, 0.07), mark * 0.82);

  // caustic light
  float c1 = caustic(q * 0.85, t);
  float c2 = caustic(q * 1.6 + 3.1, t * 1.15);
  float c = c1 * 0.62 + c2 * 0.38;
  col += vec3(0.50, 0.75, 1.0) * c * 0.6;

  // gentle vignette toward edges
  float v = smoothstep(1.35, 0.15, length((uv - vec2(0.4, 0.55)) * vec2(1.0, 1.2)));
  col *= mix(0.72, 1.0, v);

  gl_FragColor = vec4(col, 1.0);
}`;

export function PoolCanvas({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' }) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) {
      canvas.style.display = 'none';
      return;
    }
    const g = gl;

    const compile = (type: number, src: string) => {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(g.VERTEX_SHADER, VERT);
    const fs = compile(g.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      canvas.style.display = 'none';
      return;
    }
    const prog = g.createProgram()!;
    g.attachShader(prog, vs);
    g.attachShader(prog, fs);
    g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
      canvas.style.display = 'none';
      return;
    }
    g.useProgram(prog);

    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(prog, 'p');
    g.enableVertexAttribArray(loc);
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);

    const uRes = g.getUniformLocation(prog, 'uRes');
    const uTime = g.getUniformLocation(prog, 'uTime');
    const uStripe = g.getUniformLocation(prog, 'uStripe');
    const uEnd = g.getUniformLocation(prog, 'uEnd');

    const reduce = (() => {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch {
        return false;
      }
    })();

    let w = 1;
    let h = 1;
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
      w = Math.max(1, Math.round(canvas.clientWidth * scale));
      h = Math.max(1, Math.round(canvas.clientHeight * scale));
      canvas.width = w;
      canvas.height = h;
      g.viewport(0, 0, w, h);
      const aspect = w / h;
      g.uniform1f(uStripe, aspect < 1 ? 0.085 : 0.2);
      g.uniform1f(uEnd, aspect < 1 ? 0.12 : Math.min(0.32, aspect * 0.12));
    };

    let raf = 0;
    let running = false;
    const start = performance.now();
    const draw = (now: number) => {
      g.uniform2f(uRes, w, h);
      g.uniform1f(uTime, (now - start) / 1000);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      if (running) raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    draw(start + 4000);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      resize();
      if (!running) draw(performance.now());
    }) : null;
    ro?.observe(canvas);

    let onScreen = true;
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => {
          onScreen = e.isIntersecting;
          onScreen && !document.hidden ? play() : pause();
        })
      : null;
    io?.observe(canvas);
    const onVis = () => (document.hidden || !onScreen ? pause() : play());
    document.addEventListener('visibilitychange', onVis);
    play();

    return () => {
      pause();
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
