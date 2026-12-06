import { brandName } from '../data/brands';
import { gearLabels, groupLabels, measureLabels, type SizeChart } from '../data/sizeCharts';
import { chartsFor, gearsFor, groupsFor, pickChart, pickerBrands } from '../lib/charts';
import { inputMeasures } from '../lib/sizeFinder';
import { Segmented } from './ui';

/** What the chart is built on, for the small label on a model card. */
export function chartBasis(c: SizeChart): string {
  if (c.primary) return `Главная мерка: ${measureLabels[c.primary].ru.toLowerCase()}`;
  if (c.kind === 'point') return 'Точные значения';
  const keys = inputMeasures(c);
  return keys.length === 1 ? `По мерке: ${measureLabels[keys[0]].ru.toLowerCase()}` : 'Диапазоны';
}

/**
 * Brand → gear → who → model. Every step only offers what exists in the data,
 * so a shopper can never land on a table that is not there.
 */
export function ChartPicker({
  chart,
  onChange,
  tone,
  idPrefix,
}: {
  chart: SizeChart;
  onChange: (id: string) => void;
  tone: 'light' | 'deep';
  idPrefix: string;
}) {
  const brands = pickerBrands();
  const gears = gearsFor(chart.brand);
  const groups = groupsFor(chart.brand, chart.gear);
  const models = chartsFor(chart.brand, chart.gear, chart.group);
  const deep = tone === 'deep';
  const sub = deep ? 'deep' : 'plain';
  const change = (want: Parameters<typeof pickChart>[1]) => onChange(pickChart(chart, want).id);

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {brands.length > 1 && (
          <Segmented
            idPrefix={`${idPrefix}-brand`}
            label="Бренд"
            tone={tone}
            value={chart.brand}
            onChange={(b) => change({ brand: b })}
            options={brands.map((b) => ({ value: b.id, label: b.name }))}
            scrollable={brands.length > 3}
          />
        )}
        {gears.length > 1 && (
          <Segmented
            idPrefix={`${idPrefix}-gear`}
            label="Тип снаряжения"
            tone={sub}
            size="sm"
            value={chart.gear}
            onChange={(g) => change({ gear: g })}
            options={gears.map((g) => ({ value: g, label: gearLabels[g].ru }))}
            scrollable={gears.length > 3}
          />
        )}
        {groups.length > 1 && (
          <Segmented
            idPrefix={`${idPrefix}-group`}
            label="Для кого"
            tone={sub}
            size="sm"
            value={chart.group}
            onChange={(g) => change({ group: g })}
            options={groups.map((g) => ({ value: g, label: groupLabels[g].ru }))}
            scrollable={groups.length > 3}
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label={`Модель · ${brandName(chart.brand)}`}>
        {models.map((c) => {
          const active = c.id === chart.id;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(c.id)}
              className={`flex items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-[border-color,background-color] duration-300 ${
                deep
                  ? active
                    ? 'border-white bg-white/12'
                    : 'border-white/20 hover:border-white/50'
                  : active
                    ? 'border-deep bg-info-bg/50'
                    : 'border-line hover:border-muted'
              }`}
            >
              <span className="min-w-0">
                <span className={`eyebrow block text-[0.68rem] ${deep ? 'text-on-deep-muted' : 'text-muted'}`}>{chartBasis(c)}</span>
                <span className="display-narrow mt-1 block text-[1.1rem] uppercase leading-tight sm:text-[1.15rem]">{c.model}</span>
              </span>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${active ? (deep ? 'border-white bg-white' : 'border-deep bg-deep') : deep ? 'border-white/30' : 'border-line'}`}>
                {active && <span className={`h-2 w-2 rounded-full ${deep ? 'bg-deep' : 'bg-on-deep'}`} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
