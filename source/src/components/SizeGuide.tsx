import { useRef, useState } from 'react';
import { brandName } from '../data/brands';
import { chartHasInches, getChart, gearLabels, groupLabels, measureLabels, type Measurement, type SizeChart, type Unit } from '../data/sizeCharts';
import { displayValue } from '../lib/ranges';
import { inputMeasures } from '../lib/sizeFinder';
import { ChartPicker } from './ChartPicker';
import { ArrowRight, InfoIcon } from './Illustrations';
import { AnimatedHeight, Reveal, SectionHead, Segmented } from './ui';

export function keyTip(chart: SizeChart): string {
  if (chart.primary) return `Главная мерка — ${measureLabels[chart.primary].ru.toLowerCase()}. Если мерки указывают на разные размеры, ориентируйтесь на неё.`;
  if (chart.kind === 'point') return 'Для каждого размера указаны точные значения, а не диапазоны. Сверьте все мерки.';
  const keys = inputMeasures(chart);
  if (keys.length === 1) return `Таблица этой модели построена только по одной мерке: ${measureLabels[keys[0]].ru.toLowerCase()}.`;
  return 'Подходит размер, в диапазон которого попадают все ваши мерки.';
}

const isRef = (m: Measurement) => m.key === 'ref' || m.key === 'swimwearSize';

function SizeTable({ chart, unit }: { chart: SizeChart; unit: Unit }) {
  const cols = chart.measurements;
  const firstRef = cols.findIndex(isRef);
  return (
    <div className="overflow-x-auto rounded-[18px] border border-line">
      <table className="w-full min-w-[300px] border-collapse text-left">
        <caption className="sr-only">
          {brandName(chart.brand)} — {chart.model}, {groupLabels[chart.group].ru}. Источник: {chart.source.label}.
        </caption>
        <thead>
          <tr className="bg-mist">
            <th scope="col" className="sticky left-0 z-[1] bg-mist px-3 py-3 align-bottom sm:px-5">
              <span className="eyebrow text-[0.68rem] text-muted">{chart.sizeLabel ?? 'Size'}</span>
            </th>
            {cols.map((m, ci) => {
              const ref = isRef(m);
              const u: Unit | null = ref ? null : m.values[unit] ? unit : 'cm';
              const primary = chart.primary === m.key;
              return (
                <th
                  key={`${m.key}-${ci}`}
                  scope="col"
                  className={`px-3 py-3 align-bottom sm:px-5 ${primary ? 'bg-info-bg' : ''} ${ci === firstRef ? 'border-l border-line' : ''}`}
                >
                  {primary && <span className="eyebrow mb-1 block text-[0.68rem] text-info">★ главная</span>}
                  <span className={`block text-[0.8rem] font-semibold leading-tight sm:text-[0.86rem] ${ref ? 'text-muted' : ''}`}>{ref ? m.sourceLabel : measureLabels[m.key].short}</span>
                  <span className="eyebrow mt-0.5 block text-[0.68rem] text-muted">{ref ? 'size' : `${u === 'in' ? 'дюймы' : 'см'} · ${m.sourceLabel.replace(/\s*\((cm|in)\)\s*$/i, '')}`}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {chart.sizes.map((size, i) => (
            <tr key={`${size}-${i}`} className="border-t border-line transition-colors hover:bg-mist/70">
              <th scope="row" className="sticky left-0 bg-paper px-3 py-2.5 sm:px-5">
                <span className="num text-[0.95rem] font-semibold">{size}</span>
              </th>
              {cols.map((m, ci) => {
                const ref = isRef(m);
                const u: Unit = ref ? 'cm' : m.values[unit] ? unit : 'cm';
                const raw = m.values[u]?.[i] ?? null;
                return (
                  <td
                    key={`${m.key}-${ci}`}
                    className={`num whitespace-nowrap px-3 py-2.5 text-[0.84rem] sm:px-5 sm:text-[0.92rem] ${chart.primary === m.key ? 'bg-info-bg/60 font-medium' : ''} ${ref ? 'text-muted' : ''} ${ci === firstRef ? 'border-l border-line' : ''} ${raw ? '' : 'text-muted'}`}
                  >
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
  const [unit, setUnit] = useState<Unit>('cm');
  const hasIn = chartHasInches(chart);
  const effUnit: Unit = hasIn ? unit : 'cm';
  const tableKey = chart.id + effUnit;
  const firstKey = useRef(tableKey);
  const inchOnlyPartial = hasIn && effUnit === 'in' && chart.measurements.some((m) => m.input && !m.values.in);
  const brand = brandName(chart.brand);

  return (
    <section id="size-guide" aria-labelledby="size-guide-title" className="gutter border-t border-line bg-mist py-20 sm:py-28">
      <div className="wrap">
        <SectionHead
          eyebrow="Таблицы размеров"
          title={<span id="size-guide-title">Таблицы брендов</span>}
          lead="Справочник: таблицы с официальных страниц брендов, значения без изменений. У каждой модели своя таблица: размеры разных моделей и брендов не смешиваются, даже если названия совпадают."
          aside={
            <a href="#how-to-measure" className="btn btn-ghost btn-sm bg-paper">
              Как снять мерки <ArrowRight className="h-3.5 w-3.5" />
            </a>
          }
        />

        <Reveal className="mt-10 rounded-[28px] bg-paper p-4 shadow-[var(--shadow)] sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 gap-6">
            <ChartPicker chart={chart} onChange={onChartChange} tone="light" idPrefix="sg" />
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow text-[0.68rem] text-muted">Единицы измерения</p>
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

          <AnimatedHeight className="mt-6">
            <div key={tableKey} className={tableKey !== firstKey.current ? 'swap-in' : ''}>
              <div className="mb-4 flex items-start gap-3 rounded-2xl bg-info-bg px-4 py-3.5 text-[0.92rem] text-ink">
                <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-info" />
                <p className="min-w-0">
                  <strong className="font-semibold">
                    {brand} · {chart.model}:
                  </strong>{' '}
                  {keyTip(chart)}
                </p>
              </div>

              <SizeTable chart={chart} unit={effUnit} />

              <div className="mt-4 grid gap-2 text-[0.86rem] text-muted">
                {!hasIn && <p>{brand} публикует эту таблицу только в сантиметрах — переключатель дюймов недоступен.</p>}
                {inchOnlyPartial && <p>В дюймах в источнике даны не все мерки; остальные показаны в сантиметрах.</p>}
                {chart.notes.map((n) => (
                  <p key={n.ru}>
                    <span className="text-ink">{n.ru}</span>
                    {n.source && <span className="ml-1 italic opacity-80">({n.source.replace(/^Note:\s*/, '')})</span>}
                  </p>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="min-w-0 text-[0.86rem] text-muted">
                  Таблица: <span className="text-ink">{chart.sourceTitle}</span> · {gearLabels[chart.gear].en} · {groupLabels[chart.group].ru}
                  <br />
                  Источник:{' '}
                  <a href={chart.source.url} target="_blank" rel="noopener noreferrer" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                    {chart.source.label}
                  </a>
                </p>
                <button type="button" className="btn btn-solid btn-sm shrink-0" onClick={() => onFindSize(chart.id)}>
                  Подобрать размер <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </AnimatedHeight>
        </Reveal>

        <p className="mt-6 max-w-4xl text-[0.82rem] leading-relaxed text-muted">
          Значения перенесены с официальных страниц брендов без изменений, источник указан под каждой таблицей. Названия брендов — торговые марки их владельцев; этот сайт не является сайтом этих брендов.
        </p>
      </div>
    </section>
  );
}
