import { useEffect, useState } from 'react';
import { Logo } from './Logo';
import { site, waLink } from '../config/site';
import { useBodyLock, useScrolled } from '../lib/hooks';
import { ArrowRight, ChatIcon, CloseIcon, MenuIcon } from './Illustrations';

export const nav = [
  { id: 'gear', label: 'Снаряжение' },
  { id: 'brands', label: 'Бренды' },
  { id: 'size-guide', label: 'Size Guide' },
  { id: 'find-your-size', label: 'Подбор размера' },
  { id: 'how-to-measure', label: 'Как измерять' },
];

export { Logo };

export function Header() {
  const scrolled = useScrolled(12);
  const [open, setOpen] = useState(false);
  useBodyLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`sticky z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        // No backdrop-filter while the menu is open: it would trap the fixed overlay inside the header.
        open ? 'border-line bg-paper' : scrolled ? 'border-line bg-paper/90 backdrop-blur-xl' : 'border-transparent bg-paper'
      }`}
      style={{ top: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="gutter">
        <div className="wrap flex h-16 items-center justify-between gap-6 md:h-[72px]">
          <a href="#top" className="logo-link flex shrink-0 items-center gap-3" aria-label="LIMPOPO SWIM — на главную" onClick={() => setOpen(false)}>
            <Logo className={`w-[104px] transition-[width] duration-300 sm:w-[124px] ${scrolled ? 'md:w-[118px]' : 'md:w-[136px]'}`} />
            <span className="eyebrow hidden border-l border-line pl-3 text-muted sm:inline">Swim</span>
          </a>

          <nav aria-label="Основная навигация" className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="group relative rounded-full px-4 py-2 text-[0.92rem] font-medium text-ink/80 transition-colors hover:text-ink">
                {n.label}
                <span className="absolute inset-x-4 -bottom-0.5 h-px origin-left scale-x-0 bg-ink transition-transform duration-300 ease-out-expo group-hover:scale-x-100" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a href="#find-your-size" className="btn btn-solid btn-sm hidden sm:inline-flex">
              Find your size <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="gutter fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top,0px))] z-40 overflow-y-auto bg-paper pb-[max(24px,env(safe-area-inset-bottom,0px))] lg:hidden">
          <nav aria-label="Мобильная навигация" className="wrap flex flex-col pt-4">
            {[...nav, { id: 'find-your-size', label: 'Find your size' }].map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-line py-5"
                style={{ animation: `menuIn .5s cubic-bezier(.16,1,.3,1) ${i * 50}ms both` }}
              >
                <span className="display text-[1.7rem]">{n.label}</span>
                <ArrowRight className="h-5 w-5 text-muted" />
              </a>
            ))}
            <div className="mt-8 flex flex-col gap-3" style={{ animation: 'menuIn .5s cubic-bezier(.16,1,.3,1) 300ms both' }}>
              <a href={waLink('Здравствуйте! Вопрос по LIMPOPO SWIM.')} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full">
                <ChatIcon /> WhatsApp {site.whatsappDisplay}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
