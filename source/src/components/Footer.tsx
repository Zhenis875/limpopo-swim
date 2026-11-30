import { useState } from 'react';
import { site, waLink } from '../config/site';
import { nav } from './Header';
import { ArrowRight, ChatIcon, CheckIcon, CopyIcon } from './Illustrations';

const fitLinks = [
  { id: 'size-guide', label: 'Size Guide' },
  { id: 'find-your-size', label: 'Find your size' },
  { id: 'how-to-measure', label: 'Как снять мерки' },
];

export function Footer() {
  const [copied, setCopied] = useState(false);

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(site.whatsappDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.getElementById('footer-phone');
      const sel = window.getSelection();
      if (el && sel) {
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  };

  return (
    <footer className="relative bg-graphite text-on-graphite" aria-labelledby="footer-signature">
      <div aria-hidden="true" className="lane-rope" />
      <div className="gutter">
        <div className="wrap pb-[max(40px,env(safe-area-inset-bottom,0px))] pt-16 sm:pt-20">
          <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
            <div className="min-w-0">
              <p className="eyebrow text-on-graphite/50">Swim</p>
              <p className="mt-4 max-w-[34ch] text-[1.05rem] leading-relaxed text-on-graphite/80">
                Экипировка для бассейна и старта, таблицы размеров Speedo и онлайн-подбор размера стартового костюма.
              </p>
            </div>

            <div className="grid gap-10 sm:grid-cols-3">
              <nav aria-label="Разделы" className="min-w-0">
                <p className="eyebrow text-on-graphite/50">Разделы</p>
                <ul className="mt-4 grid gap-2.5">
                  {nav.slice(0, 2).map((n) => (
                    <li key={n.id}>
                      <a href={`#${n.id}`} className="text-[0.95rem] transition-colors hover:text-white">
                        {n.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav aria-label="Подбор размера" className="min-w-0">
                <p className="eyebrow text-on-graphite/50">Размеры</p>
                <ul className="mt-4 grid gap-2.5">
                  {fitLinks.map((n) => (
                    <li key={n.id}>
                      <a href={`#${n.id}`} className="text-[0.95rem] transition-colors hover:text-white">
                        {n.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="min-w-0">
                <p className="eyebrow text-on-graphite/50">Консультант</p>
                <p className="mt-4 flex flex-wrap items-center gap-2">
                  <span id="footer-phone" className="num select-all text-[1rem] text-white">
                    {site.whatsappDisplay}
                  </span>
                  <button
                    type="button"
                    onClick={copyPhone}
                    className="grid h-8 w-8 place-items-center rounded-full border border-white/20 transition-colors hover:border-white/60"
                    aria-label={copied ? 'Номер скопирован' : 'Скопировать номер'}
                  >
                    {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
                  </button>
                </p>
                <a
                  href={waLink('Здравствуйте! Вопрос по LIMPOPO SWIM.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-[0.92rem] text-on-graphite/80 underline decoration-white/25 underline-offset-4 hover:text-white"
                >
                  <ChatIcon className="h-4 w-4" /> Написать в WhatsApp <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Brand signature */}
          <div className="signature-wrap mt-16 sm:mt-24">
            <p id="footer-signature" className="signature select-none text-white" aria-label="LIMPOPO SPORT">
              <span>LIMPOPO</span> <span>SPORT</span>
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/12 pt-6 text-[0.8rem] text-on-graphite/55 md:flex-row md:items-center md:justify-between">
            <p>© 2026</p>
            <p className="max-w-[70ch] md:text-right">
              Таблицы размеров:{' '}
              <a href={site.sizeSource.url} target="_blank" rel="noopener noreferrer" className="underline decoration-white/25 underline-offset-4 hover:text-white">
                {site.sizeSource.label}
              </a>
              . Speedo — торговая марка Speedo International Limited.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
