/** Product details for search engines. Use only for coffees that are really on sale. */
import { commerce, site } from '../config/site';
import { isBuyable, type Product } from '../data/products';

export const productSchema = (p: Product) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: p.name,
  description: p.description,
  brand: { '@type': 'Brand', name: site.name },
  ...(p.image ? { image: new URL(`${p.image.base}.png`, site.url).href } : {}),
  offers: p.sizes
    .filter((s) => isBuyable(p, s))
    .map((s) => ({
      '@type': 'Offer',
      name: s.label,
      price: (s.price! / 100).toFixed(2),
      priceCurrency: commerce.currency,
      availability: 'https://schema.org/InStock',
      url: new URL(`/coffee/${p.id}/`, site.url).href,
    })),
});
