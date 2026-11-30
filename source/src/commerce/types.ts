/**
 * Commerce domain types. The UI depends only on these, so the static catalog
 * can later be replaced by a store backend (CMS, Google Sheets, OpenCart API…)
 * without touching components.
 */

export type Currency = 'KZT';

export interface Money {
  amount: number;
  currency: Currency;
}

export interface Price {
  current: Money;
  /** Previous price. When higher than `current`, the card shows a discount. */
  compareAt?: Money;
}

export type CategoryId =
  | 'goggles'
  | 'racing-suits'
  | 'caps'
  | 'swimwear'
  | 'training'
  | 'fins'
  | 'accessories'
  | 'bags';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  category: CategoryId;
  name: string;
  /** Short line above the name, e.g. audience. */
  eyebrow: string;
  /** Real product photos (URLs). Empty → the card shows an illustration plate. */
  images: string[];
  illustration?: 'jammer' | 'kneeskin';
  /** Badge on the image plate, e.g. data source. */
  badge?: string;
  /** Big figure on the plate, e.g. size range. */
  plateFigure?: string;
  /** Undefined → «Цена по запросу». Never fill with guessed prices. */
  price?: Price;
  specs: ProductSpec[];
  /** Links the card to a size chart in the Size Guide / Find Your Size. */
  sizeChartId?: string;
  inStock?: boolean;
}

/** Swap this implementation to load products from a backend. */
export interface CatalogProvider {
  list(): Product[];
}

export function discountPercent(price?: Price): number | null {
  if (!price?.compareAt) return null;
  const { current, compareAt } = price;
  if (compareAt.amount <= current.amount) return null;
  return Math.round((1 - current.amount / compareAt.amount) * 100);
}

export function formatMoney(m: Money): string {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(m.amount) + ' ₸';
}
