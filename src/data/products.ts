/**
 * Coffee catalogue: the single source for the Shop, the product pages and the
 * prices charged at checkout (workers/checkout reads this same file).
 *
 * CURRENT ENTRIES ARE PACKAGING CONCEPTS IN DEVELOPMENT, not finished products.
 * Names come from the concept bags; tasting notes, weights and other text
 * printed on the mockups are NOT confirmed specifications, so they are not
 * repeated here. When a coffee is final:
 *
 *  - set `status` to 'available' (or 'upcoming' / 'sold-out')
 *  - fill in origin, region, species, process, roast, notes and description
 *  - give each size a `price` (in cents: 2000 = $20) and `available: true`
 *  - list the grinds you really offer in `grinds`
 *  - publish the site AND redeploy the checkout function, so both use the new price
 *
 * Pages should import from './catalog', which adds test prices in test mode.
 *
 * Sizes follow the business plan's packaging (12 oz, 2 lb, 5 lb); none is
 * marked available until confirmed.
 */

export type Size = {
  id: string;
  label: string;
  /** Price in cents. Leave undefined until confirmed. */
  price?: number;
  /** True once this size is really on sale. */
  available: boolean;
  /** Temporarily out of stock: shown, but can't be chosen. */
  soldOut?: boolean;
};

export type Status = 'placeholder' | 'upcoming' | 'available' | 'sold-out';

export type Product = {
  id: string;
  name: string;
  status: Status;
  origin?: string;
  region?: string;
  /** Arabica, Robusta, or the split in a blend. */
  species?: string;
  /** Cultivar, e.g. "SL28" or "Heirloom". */
  variety?: string;
  process?: string;
  roast: 'Light' | 'Light-medium' | 'Medium' | 'To be announced';
  notes: string[];
  description: string;
  sizes: Size[];
  /** Ids from `grinds` below. List only what this coffee is offered in. */
  grinds: string[];
  /**
   * Packaging image. `base` is the path without size/extension; the site expects
   * `<base>-560.webp`, `<base>-1120.webp` and `<base>.png` (transparent background).
   */
  image?: { base: string; alt: string; width: number; height: number };
  /** Extra pictures (4:5) for the product page. Visitors tap small versions to switch between them. */
  gallery?: { src: string; alt: string }[];
  /** Soft backdrop behind the bag. */
  backdrop: string;
};

const planSizes = (): Size[] => [
  { id: '12oz', label: '12 oz', available: false },
  { id: '2lb', label: '2 lb', available: false },
  { id: '5lb', label: '5 lb', available: false },
];

const pkg = (slug: string, alt: string) => ({
  base: `/media/images/products/${slug}`,
  alt,
  width: 1122,
  height: 1402,
});

const conceptDescription =
  'We’re still choosing the coffee for this bag. Its story and price will arrive at launch.';

/** Order matters: the first product is featured on the homepage. */
export const products: Product[] = [
  {
    id: 'coffee-01',
    name: 'Single Origin',
    status: 'placeholder',
    roast: 'To be announced',
    notes: [],
    description: conceptDescription,
    sizes: planSizes(),
    image: pkg('single-origin', 'Woodfox Coffee Single Origin packaging concept: a forest-green bag with a copper fox and mountain landscape'),
    gallery: [{ src: '/media/images/products/single-origin-detail.webp', alt: 'Close-up of the green bag: copper fox, Woodfox wordmark and mountains' }],
    backdrop: '#e6e0d1',
    grinds: ['whole', 'filter', 'espresso'], // planned: OWNER TO CONFIRM
  },
  {
    id: 'coffee-02',
    name: 'House Blend No. 01',
    status: 'placeholder',
    roast: 'To be announced',
    notes: [],
    description: conceptDescription,
    sizes: planSizes(),
    image: pkg('house-blend-01', 'Woodfox Coffee House Blend No. 01 packaging concept: a cream bag with an engraved forest and lake scene'),
    gallery: [{ src: '/media/images/products/house-blend-01-detail.webp', alt: 'Close-up of the cream bag: engraved fox and Woodfox wordmark' }],
    backdrop: '#dfe3d6',
    grinds: ['whole', 'filter', 'espresso'], // planned: OWNER TO CONFIRM
  },
  {
    id: 'coffee-03',
    name: 'Espresso Blend',
    status: 'placeholder',
    roast: 'To be announced',
    notes: [],
    description: conceptDescription,
    sizes: planSizes(),
    image: pkg('espresso-blend', 'Woodfox Coffee Espresso Blend packaging concept: a black bag with a copper fox and snow-capped mountains'),
    gallery: [{ src: '/media/images/products/espresso-blend-detail.webp', alt: 'Close-up of the black bag: copper fox, Woodfox wordmark and snowy peaks' }],
    backdrop: '#ebe4d6',
    grinds: ['whole', 'filter', 'espresso'], // planned: OWNER TO CONFIRM
  },
];

export const statusLabel: Record<Status, string> = {
  placeholder: 'Coming soon',
  upcoming: 'Coming soon',
  available: 'Available',
  'sold-out': 'Sold out',
};

export const money = (cents: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: cents % 100 ? 2 : 0 }).format(
    cents / 100,
  );

/** Can this exact size be bought right now? The checkout function uses this too. */
export const isBuyable = (p: Product, s: Size) => 
  p.status === 'available' && s.available && !s.soldOut && s.price != null && s.price > 0;

/** Lowest confirmed price, or null when no price is set. */
export const fromPrice = (p: Product) => {
  const prices = p.sizes.filter((s) => isBuyable(p, s)).map((s) => s.price!);
  return prices.length ? Math.min(...prices) : null;
};

/** Every grind the shop knows about. Each coffee lists the ones it offers. */
export const WHOLE_BEAN = 'whole';
export const grinds = [
  { id: WHOLE_BEAN, label: 'Whole bean', short: 'Whole bean' },
  { id: 'filter', label: 'Ground for filter', short: 'Filter' },
  { id: 'espresso', label: 'Ground for espresso', short: 'Espresso' },
];
