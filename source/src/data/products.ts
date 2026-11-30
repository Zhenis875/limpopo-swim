/**
 * Catalog.
 *
 * Only facts from provided sources are used. Right now the single source is
 * the Speedo racing size chart, so the catalog holds one card per model and
 * audience from that chart — with sizes and key measurement, and no price
 * (prices, discounts and photos are added here once the real assortment is
 * confirmed; see `Product` for the fields).
 */
import type { CatalogProvider, Product } from '../commerce/types';
import { groupLabels, measureLabels, sizeCharts, type SizeChart } from './sizeCharts';

function sizeRange(chart: SizeChart): string {
  const first = chart.sizes[0];
  const last = chart.sizes[chart.sizes.length - 1];
  return `${first}–${last}`;
}

function sizeSpec(chart: SizeChart): string {
  const longs = chart.sizes.filter((s) => s.endsWith('L'));
  const base = `${sizeRange(chart)} · ${chart.sizes.length} разм.`;
  return longs.length ? `${base}, вкл. ${longs[0]}–${longs[longs.length - 1]}` : base;
}

function keySpec(chart: SizeChart): string {
  if (chart.primary) return measureLabels[chart.primary].ru;
  const inputs = chart.measurements.filter((m) => m.input);
  if (inputs.length === 1) return `${measureLabels[inputs[0].key].ru} (единственная мерка)`;
  return 'Не указана — сверка по всем меркам';
}

function measuresSpec(chart: SizeChart): string {
  return chart.measurements
    .filter((m) => m.input)
    .map((m) => measureLabels[m.key].short)
    .join(', ');
}

const fromSizeCharts: Product[] = sizeCharts.map((chart) => ({
  id: chart.id,
  category: 'racing-suits',
  name: chart.model,
  eyebrow: groupLabels[chart.group].short,
  images: [],
  illustration: chart.group === 'men' || chart.group === 'boys' ? 'jammer' : 'kneeskin',
  badge: 'Speedo size chart',
  plateFigure: sizeRange(chart),
  specs: [
    { label: 'Размеры', value: sizeSpec(chart) },
    { label: 'Главная мерка', value: keySpec(chart) },
    { label: 'Мерки в таблице', value: measuresSpec(chart) },
  ],
  sizeChartId: chart.id,
}));

export const staticCatalog: CatalogProvider = {
  list: () => fromSizeCharts,
};
