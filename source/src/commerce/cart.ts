/**
 * Cart state, ready to wire into a provider and checkout when the store goes
 * live. Not rendered yet: the site currently sends enquiries to a consultant.
 */
import type { Money, Product } from './types';

export interface CartLine {
  productId: string;
  size?: string;
  qty: number;
  unitPrice?: Money;
}

export type CartAction =
  | { type: 'add'; product: Product; size?: string; qty?: number }
  | { type: 'remove'; productId: string; size?: string }
  | { type: 'setQty'; productId: string; size?: string; qty: number }
  | { type: 'clear' };

const same = (l: CartLine, id: string, size?: string) => l.productId === id && l.size === size;

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const qty = action.qty ?? 1;
      const existing = lines.find((l) => same(l, action.product.id, action.size));
      if (existing) return lines.map((l) => (l === existing ? { ...l, qty: l.qty + qty } : l));
      return [...lines, { productId: action.product.id, size: action.size, qty, unitPrice: action.product.price?.current }];
    }
    case 'remove':
      return lines.filter((l) => !same(l, action.productId, action.size));
    case 'setQty':
      return lines
        .map((l) => (same(l, action.productId, action.size) ? { ...l, qty: action.qty } : l))
        .filter((l) => l.qty > 0);
    case 'clear':
      return [];
  }
}

export function cartTotal(lines: CartLine[]): Money | null {
  if (lines.some((l) => !l.unitPrice)) return null;
  return { amount: lines.reduce((s, l) => s + l.qty * (l.unitPrice?.amount ?? 0), 0), currency: 'KZT' };
}
