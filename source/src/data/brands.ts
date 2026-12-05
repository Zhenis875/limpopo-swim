import { sizeCharts } from './sizeCharts';

export interface Brand {
  id: string;
  name: string;
}

/** Brands sold in the shop for swimming (as given by the shop owner). */
export const brands: Brand[] = [
  { id: '4f', name: '4F' },
  { id: 'arena', name: 'Arena' },
  { id: 'babolat', name: 'Babolat' },
  { id: 'billabong', name: 'Billabong' },
  { id: 'compressport', name: 'Compressport' },
  { id: 'cressi', name: 'Cressi' },
  { id: 'finis', name: 'Finis' },
  { id: 'kailas', name: 'Kailas' },
  { id: 'madwave', name: 'MadWave' },
  { id: 'mavic', name: 'Mavic' },
  { id: 'naturehike', name: 'Naturehike' },
  { id: 'quiksilver', name: 'Quiksilver' },
  { id: 'restube', name: 'Restube' },
  { id: 'rip-curl', name: 'Rip Curl' },
  { id: 'roxy', name: 'Roxy' },
  { id: 'sea-to-summit', name: 'Sea To Summit' },
  { id: 'speedo', name: 'Speedo' },
  { id: 'zoggs', name: 'Zoggs' },
  { id: 'zone3', name: 'Zone3' },
];

export const brandName = (id: string) => brands.find((b) => b.id === id)?.name ?? id;
export const brandCharts = (id: string) => sizeCharts.filter((c) => c.brand === id);
export const brandsWithCharts = () => brands.filter((b) => brandCharts(b.id).length > 0);
