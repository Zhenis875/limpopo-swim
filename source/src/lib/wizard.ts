/**
 * Everything the step-by-step finder needs, kept apart from the UI:
 * which gear and who it is for exist in the data, which measurements are
 * needed for them, and the result of checking the entered measurements
 * against EVERY table of that gear.
 */
import { brandName, brands } from '../data/brands';
import { gearLabels, groupLabels, sizeCharts, type ChartGroup, type GearId, type MeasureKey, type SizeChart } from '../data/sizeCharts';
import { describe, fmtField, label, type View } from './describe';
import { parseInput } from './ranges';
import { findSize, inputMeasures, type FinderResult, type Inputs } from './sizeFinder';

const gearOrder: GearId[] = ['racing', 'swimwear', 'wetsuit', 'caps', 'goggles', 'fins', 'training', 'accessories'];
const groupOrder: ChartGroup[] = ['men', 'women', 'boys', 'girls', 'kids', 'unisex'];

/** Top-to-bottom body order, used to list measurements. */
export const MEASURE_ORDER: MeasureKey[] = ['height', 'highBust', 'chest', 'underBust', 'waist', 'hip', 'bodyLoop'];

/** "Who is it for" as a shopper says it. */
export const whoLabels: Record<ChartGroup, string> = {
  men: 'Мужчина',
  women: 'Женщина',
  boys: 'Мальчик',
  girls: 'Девочка',
  kids: 'Ребёнок',
  unisex: 'Для всех',
};

export const gearsAvailable = (): GearId[] => gearOrder.filter((g) => sizeCharts.some((c) => c.gear === g));
export const groupsOfGear = (gear: GearId): ChartGroup[] => groupOrder.filter((g) => sizeCharts.some((c) => c.gear === gear && c.group === g));
export const chartsOf = (gear: GearId, group: ChartGroup): SizeChart[] => sizeCharts.filter((c) => c.gear === gear && c.group === group);

export interface NeededMeasure {
  key: MeasureKey;
  /** Tables of this gear that use the measurement. */
  charts: SizeChart[];
  /** Tables where the brand names it as the key measurement. */
  primaryIn: SizeChart[];
}

/** The union of measurements used by the given tables, in body order. */
export function neededMeasures(charts: SizeChart[]): NeededMeasure[] {
  return MEASURE_ORDER.map((key) => ({
    key,
    charts: charts.filter((c) => inputMeasures(c).includes(key)),
    primaryIn: charts.filter((c) => c.primary === key),
  })).filter((n) => n.charts.length > 0);
}

/** Tables (any gear) that use a measurement; used for "where it is needed". */
export const chartsUsing = (key: MeasureKey): SizeChart[] => sizeCharts.filter((c) => inputMeasures(c).includes(key));

export interface Entry {
  chart: SizeChart;
  result: FinderResult;
  view: View;
  /** 0 = best. Used for ordering only. */
  rank: number;
}

function rankOf(r: FinderResult): number {
  const v = r.verdict;
  switch (v.status) {
    case 'size':
      return v.exact ? 0 : 1;
    case 'candidates':
      return v.reason === 'boundary' ? 2 : v.reason === 'between' ? 3 : 4;
    case 'outside':
      return 5;
    case 'need-primary':
      return 8;
    case 'empty':
      return 9;
  }
}

/** A table shows a size (or an honest "no size") once there is enough to say so. */
export const isAnswered = (e: Entry) => e.rank < 8;

export function parseValues(values: Record<string, string>, keys: MeasureKey[]): { inputs: Inputs; invalid: Partial<Record<MeasureKey, boolean>> } {
  const inputs: Inputs = {};
  const invalid: Partial<Record<MeasureKey, boolean>> = {};
  for (const k of keys) {
    const raw = values[k] ?? '';
    const n = parseInput(raw);
    if (raw.trim() && n == null) invalid[k] = true;
    inputs[k] = n;
  }
  return { inputs, invalid };
}

/** Check the measurements against every table of the gear; best answers first. */
export function runAll(charts: SizeChart[], inputs: Inputs): Entry[] {
  return charts
    .map((chart) => {
      const result = findSize(chart, inputs, {});
      return { chart, result, view: describe(chart, result), rank: rankOf(result) };
    })
    .sort((a, b) => a.rank - b.rank);
}

export interface BrandGroup {
  brand: string;
  name: string;
  entries: Entry[];
}

/** Group answered tables by brand; brands with the best answer come first. */
export function groupByBrand(entries: Entry[]): BrandGroup[] {
  const order = brands.map((b) => b.id);
  const map = new Map<string, Entry[]>();
  for (const e of entries) map.set(e.chart.brand, [...(map.get(e.chart.brand) ?? []), e]);
  return Array.from(map, ([brand, list]) => ({ brand, name: brandName(brand), entries: list }))
    .sort((a, b) => a.entries[0].rank - b.entries[0].rank || order.indexOf(a.brand) - order.indexOf(b.brand));
}

/** Human line for one table: "Speedo · LZR Racer X". */
export const chartTitle = (c: SizeChart) => `${brandName(c.brand)} · ${c.model}`;

/** WhatsApp message with the shopper's measurements and what the tables said. */
export function whatsappAll(gear: GearId, group: ChartGroup, inputs: Inputs, keys: MeasureKey[], entries: Entry[]): string {
  const lines = [
    'Здравствуйте! Подбор размера на сайте.',
    `Что подбираю: ${gearLabels[gear].ru} · ${groupLabels[group].ru.toLowerCase()}`,
    'Мои мерки:',
    ...keys.filter((k) => inputs[k]).map((k) => `• ${label(k)}: ${String(inputs[k]).replace('.', ',')} см`),
  ];
  const answered = entries.filter(isAnswered);
  if (answered.length) {
    lines.push('Что показали таблицы:');
    for (const e of answered) lines.push(`• ${chartTitle(e.chart)}: ${e.view.big !== '—' ? e.view.big : 'нет размера'} (${e.view.chip.toLowerCase()})`);
  }
  return lines.join('\n');
}

/** Message for the "I don't know my measurements" path: only what the shopper typed. */
export function whatsappNoMeasures(gear: GearId, group: ChartGroup, hw: { height: string; weight: string }): string {
  const lines = ['Здравствуйте! Не знаю свои мерки, нужна помощь с размером.', `Что подбираю: ${gearLabels[gear].ru} · ${groupLabels[group].ru.toLowerCase()}`];
  if (hw.height.trim()) lines.push(`Рост: ${hw.height.trim()} см`);
  if (hw.weight.trim()) lines.push(`Вес: ${hw.weight.trim()} кг`);
  return lines.join('\n');
}

/** Message about one table, with the shopper's measurements and what that table said. */
export function whatsappOne(e: Entry): string {
  const { chart, result, view } = e;
  return [
    'Здравствуйте! Подбор размера на сайте.',
    `Бренд и модель: ${chartTitle(chart)} (${groupLabels[chart.group].short})`,
    ...result.fields.map((f) => `${label(f.key)}: ${fmtField(f)}`),
    `Результат по таблице ${brandName(chart.brand)}: ${view.big !== '—' ? view.big : 'не определён'} — ${view.chip.toLowerCase()}`,
  ].join('\n');
}
