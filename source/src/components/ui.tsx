import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { prefersReducedMotion, useIsoLayoutEffect } from '../lib/hooks';

/* ─────────────────────────── Reveal on scroll ─────────────────────────── */

export function Reveal({
  children,
  className = '',
  delay = 0,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'li' | 'section' | 'article' | 'header';
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    // Elements already on screen at load are left alone.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;
    el.classList.add('reveal-pending');
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.style.transitionDelay = `${delay}ms`;
          el.classList.remove('reveal-pending');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  const Tag = as as any;
  return (
    <Tag ref={ref} className={`reveal ${className}`}>
      {children}
    </Tag>
  );
}

/* ───────────────────── Segmented control / tabs ───────────────────── */

export interface SegOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  tone = 'light',
  size = 'md',
  label,
  scrollable = false,
  idPrefix,
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  tone?: 'light' | 'deep' | 'plain';
  size?: 'sm' | 'md';
  label: string;
  scrollable?: boolean;
  idPrefix: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null);

  const measure = () => {
    const track = trackRef.current;
    if (!track) return;
    const btn = track.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(value)}"]`);
    if (!btn) return;
    setInd({ x: btn.offsetLeft, w: btn.offsetWidth });
    if (scrollable) {
      const scroller = track.parentElement;
      if (scroller) {
        const target = btn.offsetLeft - scroller.clientWidth / 2 + btn.offsetWidth / 2;
        scroller.scrollTo({ left: target, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    }
  };

  useIsoLayoutEffect(measure, [value, options.length]);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(track);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const shell =
    tone === 'deep'
      ? 'bg-white/10 text-on-deep'
      : tone === 'plain'
        ? 'bg-transparent text-ink'
        : 'bg-mist text-ink';
  const pill = tone === 'deep' ? 'bg-white' : 'bg-deep';
  const activeText = tone === 'deep' ? 'text-[#0a2c66]' : 'text-on-deep';
  const pad = size === 'sm' ? 'h-9 px-3.5 text-[0.8rem]' : 'h-11 px-4 text-[0.9rem]';

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const enabled = options.filter((o) => !o.disabled);
    const i = enabled.findIndex((o) => o.value === value);
    const next = enabled[(i + (e.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length];
    onChange(next.value);
    e.preventDefault();
    requestAnimationFrame(() => document.getElementById(`${idPrefix}-${next.value}`)?.focus());
  };

  const track = (
    <div ref={trackRef} role="tablist" aria-label={label} onKeyDown={onKey} className={`relative inline-flex items-center gap-1 rounded-full p-1 ${shell}`}>
      {ind && (
        <span
          aria-hidden="true"
          className={`absolute top-1 bottom-1 left-0 rounded-full ${pill} transition-[transform,width] duration-500 ease-out-expo`}
          style={{ transform: `translateX(${ind.x}px)`, width: ind.w }}
        />
      )}
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            id={`${idPrefix}-${o.value}`}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            data-value={o.value}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            className={`relative z-[1] shrink-0 whitespace-nowrap rounded-full font-medium transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${pad} ${
              active ? activeText : tone === 'deep' ? 'text-on-deep/80 hover:text-on-deep' : 'text-muted hover:text-ink'
            } ${!ind && active ? `${pill}` : ''}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );

  if (!scrollable) return track;
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 [mask-image:linear-gradient(90deg,transparent,#000_16px,#000_calc(100%-16px),transparent)]">
      {track}
    </div>
  );
}

/* ───────────────────────── Animated height ───────────────────────── */

export function AnimatedHeight({ children, className = '' }: { children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | null>(null);
  useEffect(() => {
    const el = inner.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      className={`transition-[height] duration-500 ease-out-expo ${className}`}
      style={{ height: h ?? 'auto', overflow: h == null ? undefined : 'hidden' }}
    >
      <div ref={inner}>{children}</div>
    </div>
  );
}

/* ─────────────────────────── Section head ─────────────────────────── */

export function SectionHead({
  eyebrow,
  title,
  lead,
  tone = 'light',
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  tone?: 'light' | 'deep';
  aside?: ReactNode;
}) {
  return (
    <Reveal as="header" className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 max-w-3xl">
        <p className={`eyebrow mb-4 ${tone === 'deep' ? 'text-on-deep-muted' : 'text-accent'}`}>{eyebrow}</p>
        <h2 className="display text-[clamp(2rem,6.2vw,4.75rem)]">{title}</h2>
        {lead && <p className={`mt-5 max-w-[60ch] text-[1.05rem] ${tone === 'deep' ? 'text-on-deep-muted' : 'text-muted'}`}>{lead}</p>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </Reveal>
  );
}
