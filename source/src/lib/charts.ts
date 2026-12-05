import { brandsWithCharts } from '../data/brands';
import { sizeCharts, type ChartGroup, type GearId, type SizeChart } from '../data/sizeCharts';

const gearOrder: GearId[] = ['racing', 'swimwear', 'wetsuit', 'caps', 'goggles', 'fins', 'training', 'accessories'];
const groupOrder: ChartGroup[] = ['men', 'women', 'boys', 'girls', 'kids', 'unisex'];

const uniq = <T,>(xs: T[]) => Array.from(new Set(xs));

export const pickerBrands = () => brandsWithCharts();

export const gearsFor = (brand: string): GearId[] =>
  gearOrder.filter((g) => sizeCharts.some((c) => c.brand === brand && c.gear === g));

export const groupsFor = (brand: string, gear: GearId): ChartGroup[] =>
  groupOrder.filter((g) => sizeCharts.some((c) => c.brand === brand && c.gear === gear && c.group === g));

export const chartsFor = (brand: string, gear: GearId, group: ChartGroup): SizeChart[] =>
  sizeCharts.filter((c) => c.brand === brand && c.gear === gear && c.group === group);

export const gearsWithCharts = (): GearId[] => uniq(sizeCharts.map((c) => c.gear));

export const firstChartOfGear = (gear: GearId): SizeChart | undefined => sizeCharts.find((c) => c.gear === gear);

/** After the shopper changes brand, gear or group, find the closest existing chart: brand first, then gear, then group. */
export function pickChart(current: SizeChart, want: Partial<{ brand: string; gear: GearId; group: ChartGroup }>): SizeChart {
  const t = { brand: want.brand ?? current.brand, gear: want.gear ?? current.gear, group: want.group ?? current.group };
  let best = current;
  let bestScore = -1;
  for (const c of sizeCharts) {
    const score = (c.brand === t.brand ? 100 : 0) + (c.gear === t.gear ? 10 : 0) + (c.group === t.group ? 1 : 0);
    if (score > bestScore) {
      best = c;
      bestScore = score;
    }
  }
  return best;
}
