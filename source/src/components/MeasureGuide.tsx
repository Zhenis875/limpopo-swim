import { useState } from 'react';
import { brandName } from '../data/brands';
import { sizeCharts, type MeasureKey } from '../data/sizeCharts';
import { plural } from '../lib/plural';
import { chartsUsing } from '../lib/wizard';
import { PlusIcon } from './Illustrations';
import { Reveal, SectionHead } from './ui';

export type Measurable = Exclude<MeasureKey, 'swimwearSize' | 'ref'>;

/** Flat measuring pictogram with the chosen measurement highlighted. */
export function MeasureFigure({ highlight, className = '' }: { highlight: Measurable; className?: string }) {
  const body = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const mark = { fill: 'none', stroke: 'var(--accent)', strokeWidth: 2.4, strokeLinecap: 'round' as const };
  return (
    <svg viewBox="0 0 140 240" className={className} aria-hidden="true">
      <g {...body} className="text-muted">
        <circle cx="70" cy="16" r="11" />
        <path d="M64 27 V33 M76 27 V33" />
        <path d="M64 33 C56 35 48 36 42 40 C39 42 38 44 38 46" />
        <path d="M76 33 C84 35 92 36 98 40 C101 42 102 44 102 46" />
        <path d="M38 46 C33 62 31 86 28 116 Q31 121 35 116 C38 98 42 80 46 60" />
        <path d="M102 46 C107 62 109 86 112 116 Q109 121 105 116 C102 98 98 80 94 60" />
        <path d="M46 58 C48 72 50 82 51 92 C49 102 45 110 45 120 C46 160 48 196 50 226 L44 230 H62 L62 226 C63 200 66 170 68 138 Q70 133 72 138 C74 170 77 200 78 226 L78 230 H96 L90 226 C92 196 94 160 95 120 C95 110 91 102 89 92 C90 82 92 72 94 58" />
      </g>
      {highlight === 'highBust' && <ellipse cx="70" cy="62" rx="23" ry="4" {...mark} />}
      {highlight === 'underBust' && <ellipse cx="70" cy="82" rx="21" ry="4" {...mark} />}
      {highlight === 'chest' && <ellipse cx="70" cy="72" rx="24" ry="4.5" {...mark} />}
      {highlight === 'waist' && <ellipse cx="70" cy="92" rx="20.5" ry="4" {...mark} />}
      {highlight === 'hip' && <ellipse cx="70" cy="120" rx="27" ry="4.5" {...mark} />}
      {highlight === 'bodyLoop' && (
        <g>
          <path d="M57 35 C54 70 60 110 70 133" {...mark} />
          <path d="M70 133 C76 104 66 66 60 35" {...mark} strokeDasharray="3 4" opacity="0.7" />
          <circle cx="58.5" cy="35" r="3" fill="var(--accent)" />
        </g>
      )}
      {highlight === 'height' && (
        <g>
          <path d="M70 5 H128" stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="3 3" fill="none" />
          <path d="M100 230 H128" stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="3 3" fill="none" />
          <path d="M124 7 V228 M119 12 L124 6 L129 12 M119 223 L124 229 L129 223" {...mark} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

export interface MeasureHelp {
  title: string;
  en: string;
  /** One line shown next to the picture while filling in the form. */
  short: string;
  steps: string[];
}

/** General measuring advice. Brands word their measurements slightly differently, so the table of the chosen model stays the reference. */
export const measureHelp: Partial<Record<Measurable, MeasureHelp>> = {
  height: {
    title: 'Рост',
    en: 'Height',
    short: 'Без обуви, спиной к стене.',
    steps: ['Без обуви, спиной к стене, пятки вместе.', 'Положите на макушку книгу или линейку параллельно полу и отметьте точку.', 'Измерьте расстояние от пола до отметки.'],
  },
  highBust: {
    title: 'Обхват под подмышками',
    en: 'High bust',
    short: 'Лента под подмышками, над грудью.',
    steps: ['Встаньте прямо, руки опущены.', 'Проведите ленту горизонтально под подмышками, над грудью, и по лопаткам.', 'Лента прилегает плотно, но не сдавливает.'],
  },
  chest: {
    title: 'Обхват груди',
    en: 'Chest / bust',
    short: 'По самой выступающей части груди.',
    steps: ['Руки опущены, дыхание спокойное.', 'Лента проходит под подмышками, по самым выступающим точкам груди и по лопаткам.', 'Следите, чтобы лента сзади не опускалась.'],
  },
  waist: {
    title: 'Талия',
    en: 'Waist',
    short: 'По самой узкой части торса.',
    steps: ['Найдите самую узкую часть торса — обычно чуть выше пупка.', 'Держите ленту горизонтально, не втягивайте живот.', 'Лента прилегает плотно, но не сдавливает.'],
  },
  hip: {
    title: 'Обхват бёдер',
    en: 'Hips',
    short: 'По самой широкой части бёдер.',
    steps: ['Встаньте прямо, стопы вместе.', 'Проведите ленту горизонтально по самой широкой части бёдер и ягодиц.', 'Проверьте в зеркале, что лента не перекосилась сзади.'],
  },
  bodyLoop: {
    title: 'Body Loop',
    en: 'Body Loop',
    short: 'От плеча вниз и обратно на плечо.',
    steps: [
      'Вертикальный обхват торса: начните с середины плеча.',
      'Ведите ленту вниз по груди и животу, через промежность и вверх по спине.',
      'Замкните ленту в той же точке на плече. Удобнее мерить вдвоём.',
    ],
  },
};

const guideOrder: Measurable[] = ['hip', 'waist', 'chest', 'highBust', 'bodyLoop', 'height'];

/** Where a measurement is used, counted from the data (never typed in). */
function usageLines(key: Measurable): string[] {
  const used = chartsUsing(key);
  if (!used.length) return [];
  const brandsUsing = Array.from(new Set(used.map((c) => c.brand))).map(brandName);
  const lines = [`Нужна в ${used.length} ${plural(used.length, 'таблице', 'таблицах', 'таблицах')} из ${sizeCharts.length}: ${brandsUsing.join(', ')}.`];
  const primary = used.filter((c) => c.primary === key);
  if (primary.length) {
    const models = Array.from(new Set(primary.map((c) => `${brandName(c.brand)} ${c.model}`)));
    lines.push(`Главная мерка у: ${models.join(', ')}.`);
  }
  return lines;
}

const rules = [
  'Измеряйте по телу — без одежды или в тонком белье.',
  'Лента лежит ровно и прилегает плотно, но не сдавливает.',
  'Стойте прямо и расслабленно, дышите спокойно.',
  'Попросите кого-нибудь помочь — так замер точнее.',
  'Записывайте результат сразу, в сантиметрах.',
];

export function MeasureGuide() {
  const [open, setOpen] = useState<Measurable | null>('hip');
  const items = guideOrder.filter((k) => measureHelp[k] && chartsUsing(k).length > 0);

  return (
    <section id="how-to-measure" aria-labelledby="measure-title" className="gutter border-t border-line bg-paper py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Как измерять"
          title={<span id="measure-title">Как снять мерки</span>}
          lead="Нужна мягкая сантиметровая лента и пять минут. Лучше вдвоём: так замер точнее."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="min-w-0">
            <Reveal>
              <h3 className="eyebrow text-accent">Общие правила</h3>
              <ol className="mt-5 grid gap-0">
                {rules.map((r, i) => (
                  <li key={r} className="grid grid-cols-[2.25rem_1fr] items-baseline border-t border-line py-3.5 text-[0.98rem]">
                    <span className="num text-[0.8rem] text-muted">{String(i + 1).padStart(2, '0')}</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal className="mt-10 grid gap-3" delay={80}>
              <div className="rounded-2xl bg-mist px-5 py-4">
                <p className="display-narrow text-[0.95rem] uppercase">Нет сантиметровой ленты?</p>
                <p className="mt-1 text-[0.92rem] text-muted">Возьмите нитку или шнурок, обведите нужное место, отметьте длину и приложите к линейке.</p>
              </div>
              <div className="rounded-2xl bg-info-bg px-5 py-4">
                <p className="display-narrow text-[0.95rem] uppercase">А можно только рост и вес?</p>
                <p className="mt-1 text-[0.92rem] text-ink">
                  Для точного размера — нет. Таблицы брендов для стартовых костюмов и купальников построены по обхватам тела, а при одинаковом росте и весе обхваты бывают разными. Сайт не угадывает размер, чтобы вы не ошиблись. Рост учитывается там, где бренд сам указывает его в таблице. Не знаете мерки — напишите специалисту в WhatsApp.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal className="min-w-0" delay={120}>
            <ul className="border-b border-line">
              {items.map((key) => {
                const it = { key, ...measureHelp[key]!, usage: usageLines(key) };
                const isOpen = open === it.key;
                return (
                  <li key={it.key} className="border-t border-line">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`measure-${it.key}`}
                        onClick={() => setOpen(isOpen ? null : it.key)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="display-narrow text-[1.25rem] uppercase sm:text-[1.45rem]">{it.title}</span>
                          <span className="eyebrow text-[0.68rem] text-muted">{it.en}</span>
                        </span>
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line transition-transform duration-500 ease-out-expo ${isOpen ? 'rotate-45 bg-deep text-on-deep' : ''}`}>
                          <PlusIcon />
                        </span>
                      </button>
                    </h3>
                    <div id={`measure-${it.key}`} className="acc-collapse" data-open={isOpen}>
                      <div>
                        <div className="grid grid-cols-[96px_1fr] gap-5 pb-6 sm:grid-cols-[120px_1fr] sm:gap-8">
                          <MeasureFigure highlight={it.key} className="h-auto w-full" />
                          <div className="min-w-0">
                            <ol className="grid grid-cols-1 gap-2.5">
                              {it.steps.map((s, i) => (
                                <li key={s} className="grid grid-cols-[1.5rem_1fr] text-[0.95rem]">
                                  <span className="num text-[0.78rem] text-accent">{i + 1}</span>
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ol>
                            {it.usage.length > 0 && (
                              <div className="mt-4 grid gap-1 rounded-xl bg-info-bg px-3.5 py-2.5 text-[0.86rem] text-ink">
                                {it.usage.map((l) => (
                                  <p key={l}>{l}</p>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
