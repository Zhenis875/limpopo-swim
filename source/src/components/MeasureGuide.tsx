import { useState } from 'react';
import type { MeasureKey } from '../data/sizeCharts';
import { PlusIcon } from './Illustrations';
import { Reveal, SectionHead } from './ui';

type Measurable = Exclude<MeasureKey, 'swimwearSize'>;

/** Flat measuring pictogram with the chosen measurement highlighted. */
function MeasureFigure({ highlight, className = '' }: { highlight: Measurable; className?: string }) {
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

const items: { key: Measurable; title: string; en: string; steps: string[]; usedIn: string }[] = [
  {
    key: 'hip',
    title: 'Обхват бёдер',
    en: 'Hip',
    steps: ['Встаньте прямо, стопы вместе.', 'Проведите ленту горизонтально по самой широкой части бёдер и ягодиц.', 'Проверьте в зеркале, что лента не перекосилась сзади.'],
    usedIn: 'Главная мерка для LZR Racer X — мужской, женской и Junior.',
  },
  {
    key: 'bodyLoop',
    title: 'Body Loop',
    en: 'Body Loop',
    steps: [
      'Вертикальный обхват торса: начните с середины плеча.',
      'Ведите ленту вниз по груди и животу, через промежность и вверх по спине.',
      'Замкните ленту в той же точке на плече. Удобнее мерить вдвоём.',
    ],
    usedIn: 'Главная мерка для женского LZR Racer Elite 2. Есть в таблицах женского и Junior girls LZR Racer X.',
  },
  {
    key: 'waist',
    title: 'Талия',
    en: 'Waist',
    steps: ['Найдите самую узкую часть торса — обычно чуть выше пупка.', 'Держите ленту горизонтально, не втягивайте живот.', 'Лента прилегает плотно, но не сдавливает.'],
    usedIn: 'Единственная мерка в таблице мужского LZR Racer Elite 2; есть во всех остальных таблицах.',
  },
  {
    key: 'chest',
    title: 'Обхват груди',
    en: 'Chest',
    steps: ['Руки опущены, дыхание спокойное.', 'Лента проходит под подмышками, по самым выступающим точкам груди и по лопаткам.', 'Следите, чтобы лента сзади не опускалась.'],
    usedIn: 'Женские таблицы, Junior girls LZR Racer X и Junior Fastskin Endurance+.',
  },
  {
    key: 'height',
    title: 'Рост',
    en: 'Height',
    steps: ['Без обуви, спиной к стене, пятки вместе.', 'Положите на макушку книгу или линейку параллельно полу и отметьте точку.', 'Измерьте расстояние от пола до отметки.'],
    usedIn: 'Только в таблице Junior Fastskin Endurance+.',
  },
];

const rules = [
  'Измеряйте по телу — без одежды или в тонком белье.',
  'Лента лежит ровно и прилегает плотно, но не сдавливает.',
  'Стойте прямо и расслабленно, дышите спокойно.',
  'Попросите кого-нибудь помочь — так замер точнее.',
  'Записывайте результат сразу, в сантиметрах.',
];

const modelTips = [
  { model: 'LZR Racer X', tip: 'Главная мерка — обхват бёдер (мужская, женская и Junior модели).' },
  { model: 'LZR Racer Elite 2 · женский', tip: 'Главная мерка — Body Loop. Размеры L на 1 см длиннее — для длинного торса.' },
  { model: 'LZR Racer Elite 2 · мужской', tip: 'Размер определяется только по талии. High Waisted Jammer — на 1,5 см выше.' },
  { model: 'Junior Fastskin Endurance+', tip: 'Точные значения роста, груди и талии для каждого размера. Если мерки между значениями — сверьтесь с таблицей.' },
];

export function MeasureGuide() {
  const [open, setOpen] = useState<Measurable | null>('hip');

  return (
    <section id="how-to-measure" aria-labelledby="measure-title" className="gutter border-t border-line bg-paper py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="How to measure"
          title={<span id="measure-title">Как снять мерки</span>}
          lead="Стартовый костюм сидит плотнее обычного купальника, поэтому точные мерки важнее привычного размера. Пять минут с сантиметровой лентой — и таблица даст ответ."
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

            <Reveal className="mt-10" delay={80}>
              <h3 className="eyebrow text-accent">Главные мерки по моделям</h3>
              <ul className="mt-5 grid gap-3">
                {modelTips.map((t) => (
                  <li key={t.model} className="rounded-2xl bg-mist px-5 py-4">
                    <p className="display-narrow text-[0.95rem] uppercase">{t.model}</p>
                    <p className="mt-1 text-[0.92rem] text-muted">{t.tip}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[0.84rem] text-muted">По данным таблиц и примечаний Speedo.</p>
            </Reveal>
          </div>

          <Reveal className="min-w-0" delay={120}>
            <ul className="border-b border-line">
              {items.map((it) => {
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
                            <ol className="grid gap-2.5">
                              {it.steps.map((s, i) => (
                                <li key={s} className="grid grid-cols-[1.5rem_1fr] text-[0.95rem]">
                                  <span className="num text-[0.78rem] text-accent">{i + 1}</span>
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ol>
                            <p className="mt-4 rounded-xl bg-info-bg px-3.5 py-2.5 text-[0.86rem] text-ink">{it.usedIn}</p>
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
