/**
 * Works out an order from the catalogue. The checkout function runs this on
 * the server, so a price sent by a browser is never trusted.
 */
import { grinds, isBuyable, type Product } from '../data/products.ts';

export const MAX_QTY = 20;
export const MAX_LINES = 20;

export type OrderItem = { id: string; name: string; size: string; grind: string; quantity: number; unitAmount: number };
export type OrderResult = { ok: true; items: OrderItem[]; subtotal: number } | { ok: false; error: string };

const fail = (error: string): OrderResult => ({ ok: false, error });

export function buildOrder(input: unknown, products: Product[]): OrderResult {
  if (!Array.isArray(input) || input.length === 0) return fail('Your cart is empty.');
  if (input.length > MAX_LINES) return fail('That’s too many different items for one order.');

  const items: OrderItem[] = [];
  for (const line of input) {
    if (!line || typeof line !== 'object') return fail('Something in your cart isn’t valid.');
    const { id, size: sizeId, grind: grindId, quantity, subscription } = line as Record<string, unknown>;
    if (subscription) return fail('Subscriptions aren’t available yet.');

    const product = products.find((p) => p.id === id);
    const size = product?.sizes.find((s) => s.id === sizeId);
    if (!product || !size || !isBuyable(product, size)) return fail('Something in your cart isn’t available right now.');
    const grind = grinds.find((g) => g.id === grindId);
    if (!grind || !product.grinds.includes(grind.id)) return fail('Please choose whole bean or a grind.');
    if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > MAX_QTY)
      return fail(`Please choose a quantity from 1 to ${MAX_QTY}.`);

    items.push({
      id: product.id,
      name: product.name,
      size: size.label,
      grind: grind.label,
      quantity: quantity as number,
      unitAmount: size.price!,
    });
  }
  return { ok: true, items, subtotal: items.reduce((t, i) => t + i.unitAmount * i.quantity, 0) };
}
