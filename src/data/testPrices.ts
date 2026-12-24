/**
 * SAMPLE DATA FOR TESTING ON YOUR OWN COMPUTER. Never shown to customers.
 *
 * Used only by `npm run dev:shop` / `dev:stripe`, and by the checkout function
 * while it runs with a Stripe test key. The prices are deliberately odd so
 * nobody mistakes them for real ones. Real prices go in products.ts.
 */
import { isBuyable, type Product } from './products.ts';

type Sample = { status: Product['status']; prices: Record<string, number>; soldOut?: string[]; grinds?: string[] };

const samples: Record<string, Sample> = {
  // Two sizes on sale, one not offered (no price).
  'coffee-01': { status: 'available', prices: { '12oz': 1111, '2lb': 2222 } },
  // One size on sale, one sold out, and fewer grinds.
  'coffee-02': { status: 'available', prices: { '12oz': 1234, '2lb': 2345 }, soldOut: ['2lb'], grinds: ['whole', 'filter'] },
  // coffee-03 is left as "Coming soon" to prove coffees that aren't on sale can't be bought.
};

export const withTestPrices = (products: Product[]): Product[] =>
  products.map((p) => {
    const t = samples[p.id];
    // Once a coffee has a real price, use that instead.
    if (!t || p.sizes.some((s) => isBuyable(p, s))) return p;
    return {
      ...p,
      status: t.status,
      grinds: t.grinds ?? p.grinds,
      sizes: p.sizes.map((s) =>
        t.prices[s.id] ? { ...s, price: t.prices[s.id], available: true, soldOut: t.soldOut?.includes(s.id) } : s,
      ),
    };
  });
