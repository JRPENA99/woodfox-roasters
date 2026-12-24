/**
 * What pages and the cart import. Normally this is exactly products.ts.
 * In local test mode (`npm run dev:shop`) it adds made-up test prices.
 */
import { products as base } from './products';
import { withTestPrices } from './testPrices';
import { commerce } from '../config/site';

export * from './products';

export const products = import.meta.env.DEV && commerce.mode === 'test' ? withTestPrices(base) : base;
export const getProduct = (id: string) => products.find((p) => p.id === id);
