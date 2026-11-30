import { useRef, useState } from 'react';
import { site } from '../config/site';
import {
  chartHasInches,
  chartsByGroup,
  getChart,
  groupLabels,
  measureLabels,
  measureYourselfNote,
  type ChartGroup,
  type Measurement,
  type SizeChart,
  type Unit,
} from '../data/sizeCharts';
import { displayValue } from '../lib/ranges';
import { ArrowRight, InfoIcon } from './Illustrations';
import { AnimatedHeight, Reveal, SectionHead, Segmented } from './ui';

type TopTab = 'men' | 'women' | 'junior';

export function keyTip(chart: SizeChart): string {
  if (chart.primary) return `Главная мерка — ${measureLabels[chart.primary].ru.toLowerCase()}. Если мерки указывают на разные размеры, ориентируйтесь на неё.`;
  if (chart.kind === 'point') return 'Для каждого размера указаны точные значения роста, обхвата груди и талии, а не диапазоны. Сверьте все мерки.';
  return 'Таблица этой модели построена только по талии.';
}

function columnUnit(m: Measurement, unit: Unit): Unit | null {
  if (m.key === 'swimwearSize') return null;
  return m.values[unit] ? unit : 'cm';
}

function SizeTable({ chart, unit }: { chart: SizeChart; unit: Unit }) {
  const cols = chart.measurements;
  return (
    <div className="overflow-x-auto rounded-[18px] border border-line">
      <table className="w-full min-w-[300px] border-collapse text-left">
        <caption className="sr-only">
          {chart.model} — {groupLabels[chart.group].ru}. Источник: Speedo.
        </caption>
        <thead>
          <tr className="bg-mist">
            <th scope="col" className="sticky left-0 z-[1] bg-mist px-3 py-3 align-bottom sm:px-5">
              <span className="eyebrow text-[0.68rem] text-muted">Size</span>
            </th>
            {cols.map((m) => {
              const u = columnUnit(m, unit);
              const primary = chart.primary === m.key;
              return (
                <th key={m.key} scope="col" className={`px-3 py-3 align-bottom sm:px-5 ${primary ? 'bg-info-bg' : ''}`}>
                  {primary && <span className="eyebrow mb-1 block text-[0.68rem] text-info">★ главная</span>}
                  <span className="block text-[0.8rem] font-semibold leading-tight sm:text-[0.86rem]">{measureLabels[m.key].short}</span>
                  <span className="eyebrow mt-0.5 block text-[0.68rem] text-muted">{u === 'in' ? 'дюймы' : u === 'cm' ? 'см' : 'size'}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {chart.sizes.map((size, i) => (
            <tr key={size} className="border-t border-line transition-colors hover:bg-mist/70">
              <th scope="row" className="sticky left-0 bg-paper px-3 py-2.5 sm:px-5">
                <span className="num text-[0.95rem] font-semibold">{size}</span>
              </th>
              {cols.map((m) => {
                const u = columnUnit(m, unit) ?? 'cm';
                const raw = m.values[u]?.[i] ?? null;
                return (
                  <td key={m.key} className={`num whitespace-nowrap px-3 py-2.5 text-[0.84rem] sm:px-5 sm:text-[0.92rem] ${chart.primary === m.key ? 'bg-info-bg/60 font-medium' : ''} ${raw ? '' : 'text-muted'}`}>
                    {displayValue(raw)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SizeGuide({
  chartId,
  onChartChange,
  onFindSize,
}: {
  chartId: string;
  onChartChange: (id: string) => void;
  onFindSize: (id: string) => void;
}) {
  const chart = getChart(chartId)!;
  const top: TopTab = chart.group === 'men' ? 'men' : chart.group === 'women' ? 'women' : 'junior';
  const [unit, setUnit] = useState<Unit>('cm');
  const hasIn = chartHasInches(chart);
  const effUnit: Unit = hasIn ? unit : 'cm';
  const tableKey = chart.id + effUnit;
  const firstKey = useRef(tableKey);

  const selectGroup = (g: ChartGroup) => {
    if (g === chart.group) return;
    const idx = chartsByGroup(chart.group).findIndex((c) => c.id === chart.id);
    const list = chartsByGroup(g);
    onChartChange(list[Math.min(Math.max(idx, 0), list.length - 1)].id);
  };

  const inchOnlyPartial = hasIn && effUnit === 'in' && chart.measurements.some((m) => m.input && !m.values.in);

  return (
    <section id="size-guide" aria-labelledby="size-guide-title" className="gutter border-t border-line bg-mist py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Racing suits · Speedo size chart"
          title={<span id="size-guide-title">Size Guide</span>}
          lead={measureYourselfNote.ru}
          aside={
            <a href="#how-to-measure" className="btn btn-ghost btn-sm bg-paper">
              Как снять мерки <ArrowRight className="h-3.5 w-3.5" />
            </a>
          }
        />

        <Reveal className="mt-10 rounded-[28px] bg-paper p-4 shadow-[var(--shadow)] sm:p-8 lg:p-10">
          {/* Controls */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Segmented
                idPrefix="sg-top"
                label="Категория размеров"
                value={top}
                onChange={(t) => selectGroup(t === 'junior' ? 'boys' : t)}
                options={[
                  { value: 'men', label: 'Мужские' },
                  { value: 'women', label: 'Женские' },
                  { value: 'junior', label: 'Детские' },
                ]}
              />
              {top === 'junior' && (
                <div className="swap-in">
                  <Segmented
                    idPrefix="sg-jr"
                    label="Junior"
                    tone="plain"
                    size="sm"
                    value={chart.group as 'boys' | 'girls'}
                    onChange={(g) => selectGroup(g)}
                    options={[
                      { value: 'boys', label: 'Мальчики' },
                      { value: 'girls', label: 'Девочки' },
                    ]}
                  />
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Segmented
                idPrefix="sg-unit"
                label="Единицы измерения"
                size="sm"
                value={effUnit}
                onChange={setUnit}
                options={[
                  { value: 'cm', label: 'см' },
                  { value: 'in', label: 'дюймы', disabled: !hasIn },
                ]}
              />
            </div>
          </div>

          {/* Model picker */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Модель">
            {chartsByGroup(chart.group).map((c) => {
              const active = c.id === chart.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChartChange(c.id)}
                  className={`flex items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-[border-color,background-color] duration-300 ${
                    active ? 'border-deep bg-info-bg/50' : 'border-line hover:border-muted'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="eyebrow block text-[0.6rem] text-muted">{groupLabels[c.group].en}</span>
                    <span className="display-narrow mt-1 block text-[1.15rem] uppercase leading-tight">{c.model}</span>
                  </span>
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${active ? 'border-deep bg-deep' : 'border-line'}`}>
                    {active && <span className="h-2 w-2 rounded-full bg-on-deep" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Table */}
          <AnimatedHeight className="mt-6">
            <div key={tableKey} className={tableKey !== firstKey.current ? 'swap-in' : ''}>
              <div className="mb-4 flex items-start gap-3 rounded-2xl bg-info-bg px-4 py-3.5 text-[0.92rem] text-ink">
                <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-info" />
                <p className="min-w-0">
                  <strong className="font-semibold">{chart.model}:</strong> {keyTip(chart)}
                </p>
              </div>

              <SizeTable chart={chart} unit={effUnit} />

              <div className="mt-4 grid gap-2 text-[0.86rem] text-muted">
                {!hasIn && <p>Speedo публикует эту таблицу только в сантиметрах — переключатель дюймов недоступен.</p>}
                {inchOnlyPartial && <p>В дюймах в источнике дана только талия; остальные мерки показаны в сантиметрах.</p>}
                {chart.notes.map((n) => (
                  <p key={n.ru}>
                    <span className="text-ink">{n.ru}</span>
                    {n.source && <span className="ml-1 italic opacity-80">({n.source.replace(/^Note:\s*/, '')})</span>}
                  </p>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[0.86rem] text-muted">
                  Таблица: <span className="text-ink">{chart.sourceTitle}</span> · {groupLabels[chart.group].en}
                </p>
                <button type="button" className="btn btn-solid btn-sm" onClick={() => onFindSize(chart.id)}>
                  Подобрать размер для {chart.model} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </AnimatedHeight>
        </Reveal>

        <p className="mt-6 max-w-4xl text-[0.82rem] leading-relaxed text-muted">
          Источник таблиц размеров:{' '}
          <a href={site.sizeSource.url} target="_blank" rel="noopener noreferrer" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            {site.sizeSource.label}
          </a>
          . Значения перенесены без изменений. Speedo — торговая марка Speedo International Limited; этот сайт не является сайтом Speedo.
        </p>
      </div>
    </section>
  );
}
