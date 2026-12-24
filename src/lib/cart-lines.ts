/**
 * The rules of the cart, with no browser code so they can be tested on their own.
 * src/scripts/cart.ts stores the result; src/lib/order.ts re-checks it at checkout.
 */
import { isBuyable, type Product, type Size } from '../data/products.ts';

export type Line = { id: string; size: string; grind: string; qty: number };
export type Mode = 'prelaunch' | 'test' | 'live';
export const MAX_QTY = 20;

/** Why a size can't be chosen, or null when it can. */
export const sizeProblem = (p: Product, s: Size): string | null => {
  if (p.status === 'sold-out' || s.soldOut) return 'Sold out';
  if (p.status === 'available' && !isBuyable(p, s)) return 'Unavailable';
  return null;
};

/**
 * Can this size go in the cart? Before launch, coming-soon coffees can (there is
 * no checkout, and the cart says so). Once the shop is open, only coffee that is
 * really on sale can.
 */
export const canAdd = (p: Product, s: Size, mode: Mode) =>
  isBuyable(p, s) || (mode === 'prelaunch' && p.status !== 'available' && sizeProblem(p, s) === null);

export const keyOf = (l: Line) => [l.id, l.size, l.grind].join('|');

export function isValidLine(l: Line, products: Product[], mode: Mode) {
  const p = products.find((x) => x.id === l?.id);
  const s = p?.sizes.find((x) => x.id === l.size);
  return !!p && !!s && canAdd(p, s, mode) && p.grinds.includes(l.grind) && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= MAX_QTY;
}

/** Same coffee, size and grind: add to the existing line. Anything different: a new line. */
export function mergeLine(lines: Line[], line: Line): { lines: Line[]; added: number } {
  const existing = lines.find((l) => keyOf(l) === keyOf(line));
  if (!existing) return { lines: [...lines, line], added: line.qty };
  const qty = Math.min(existing.qty + line.qty, MAX_QTY);
  return { lines: lines.map((l) => (l === existing ? { ...l, qty } : l)), added: qty - existing.qty };
}

export const changeQty = (lines: Line[], key: string, qty: number) =>
  lines.map((l) => (keyOf(l) === key ? { ...l, qty: Math.max(0, Math.min(qty, MAX_QTY)) } : l)).filter((l) => l.qty > 0);

/** Price in cents, or null while no price is approved. */
export const unitPrice = (l: Line, products: Product[]): number | null => {
  const p = products.find((x) => x.id === l.id);
  const s = p?.sizes.find((x) => x.id === l.size);
  return p && s && isBuyable(p, s) ? s.price! : null;
};

/** Total in cents, or null if any item doesn't have an approved price yet. */
export const subtotal = (lines: Line[], products: Product[]): number | null =>
  lines.reduce<number | null>((t, l) => {
    const u = unitPrice(l, products);
    return t === null || u === null ? null : t + u * l.qty;
  }, 0);

export const count = (lines: Line[]) => lines.reduce((n, l) => n + l.qty, 0);
