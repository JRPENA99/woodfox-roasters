/**
 * MADE-UP PRICES FOR TESTING ON YOUR OWN COMPUTER. Never shown to customers.
 *
 * Used only by `npm run dev:shop` and by the checkout function while it runs
 * with a Stripe test key. The amounts are deliberately odd so nobody mistakes
 * them for real ones. Real prices go in products.ts.
 */
import { isBuyable, type Product } from './products.ts';

const test: Record<string, { status: Product['status']; prices: Record<string, number> }> = {
  'coffee-01': { status: 'available', prices: { '12oz': 1111, '2lb': 2222 } },
  'coffee-02': { status: 'available', prices: { '12oz': 1234 } },
  // coffee-03 is left as "Coming soon" to prove unavailable coffees can't be bought.
};

export const withTestPrices = (products: Product[]): Product[] =>
  products.map((p) => {
    const t = test[p.id];
    // Once a coffee has a real price, use that instead.
    if (!t || p.sizes.some((s) => isBuyable(p, s))) return p;
    return {
      ...p,
      status: t.status,
      sizes: p.sizes.map((s) => (t.prices[s.id] ? { ...s, price: t.prices[s.id], available: true } : s)),
    };
  });
