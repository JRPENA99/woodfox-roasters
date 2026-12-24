/** Run with `npm test`. Stripe is imitated here, so no network or keys are needed. */
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import worker, { keyMode, verifySignature, type Env } from '../workers/checkout/index.ts';
import { products } from '../src/data/products.ts';
import { withTestPrices } from '../src/data/testPrices.ts';
import { buildOrder } from '../src/lib/order.ts';

const env: Env = { SITE_URL: 'https://site.test', STRIPE_SECRET_KEY: 'sk_test_fake', STRIPE_WEBHOOK_SECRET: 'whsec_fake' };
const line = { id: 'coffee-01', size: '12oz', grind: 'whole', quantity: 2 };
const catalogue = withTestPrices(products);

type Call = { url: string; body: URLSearchParams | undefined };
let calls: Call[] = [];
let session: Record<string, unknown> = {};
const realFetch = globalThis.fetch;

beforeEach(() => {
  calls = [];
  session = { id: 'cs_test_1', status: 'complete', payment_status: 'paid', amount_total: 2777, livemode: false, payment_intent: 'pi_1' };
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: init.body as URLSearchParams | undefined });
    const isCreate = url.endsWith('/checkout/sessions');
    return Response.json(isCreate ? { url: 'https://checkout.stripe.com/c/pay/cs_test_1' } : session);
  }) as unknown as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

const post = (path: string, body: unknown, e = env, headers = {}) =>
  worker.fetch(new Request(`https://fn.test${path}`, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers }), e);

const signed = (event: unknown, secret = 'whsec_fake', at = Math.floor(Date.now() / 1000)) => {
  const payload = JSON.stringify(event);
  const sig = createHmac('sha256', secret).update(`${at}.${payload}`).digest('hex');
  return { payload, headers: { 'Stripe-Signature': `t=${at},v1=${sig},v0=abc,destination=we_1` } };
};

test('the real catalogue has nothing for sale yet', () => {
  for (const p of products)
    for (const s of p.sizes)
      assert.equal(buildOrder([{ ...line, id: p.id, size: s.id }], products).ok, false);
});

test('multiple items and quantities add up from catalogue prices', () => {
  const r = buildOrder([line, { ...line, id: 'coffee-02', quantity: 3, unitAmount: 1, price: 1 }], catalogue);
  assert.ok(r.ok);
  assert.equal(r.subtotal, 2 * 1111 + 3 * 1234);
});

test('bad or unavailable items are refused', () => {
  const bad = [
    { ...line, id: 'coffee-03' }, { ...line, id: 'nope' }, { ...line, size: '5lb' }, { ...line, grind: 'x' }, { ...line, id: 'coffee-02', grind: 'espresso' }, { ...line, id: 'coffee-02', size: '2lb' },
    { ...line, quantity: 0 }, { ...line, quantity: -1 }, { ...line, quantity: 1.5 }, { ...line, quantity: 21 }, { ...line, quantity: '2' },
    { ...line, subscription: '2w' }, null,
  ];
  for (const b of bad) assert.equal(buildOrder([line, b], catalogue).ok, false, JSON.stringify(b));
  for (const b of [[], null, {}, Array(21).fill(line)]) assert.equal(buildOrder(b, catalogue).ok, false);
});

test('live keys are refused unless explicitly approved', async () => {
  assert.equal(keyMode({ ...env, STRIPE_SECRET_KEY: 'sk_live_x' }), null);
  assert.equal(keyMode({ ...env, STRIPE_SECRET_KEY: undefined }), null);
  assert.equal(keyMode(env), 'test');
  const res = await post('/checkout', { items: [line], expectedSubtotal: 2222 }, { ...env, STRIPE_SECRET_KEY: 'sk_live_x' });
  assert.equal(res.status, 503);
  assert.equal(calls.length, 0);
});

test('even an approved live key cannot sell test-priced coffee', async () => {
  const live = { ...env, STRIPE_SECRET_KEY: 'sk_live_x', ALLOW_LIVE_PAYMENTS: 'true' };
  assert.equal((await post('/checkout', { items: [line], expectedSubtotal: 2222 }, live)).status, 400);
  assert.equal(calls.length, 0);
});

test('checkout sends server prices, shipping and address collection to Stripe', async () => {
  const res = await post('/checkout', { items: [line], expectedSubtotal: 2222 });
  assert.equal(res.status, 200);
  assert.equal(((await res.json()) as any).url, 'https://checkout.stripe.com/c/pay/cs_test_1');
  const b = calls[0].body!;
  assert.equal(b.get('mode'), 'payment');
  assert.equal(b.get('line_items[0][price_data][unit_amount]'), '1111');
  assert.equal(b.get('line_items[0][quantity]'), '2');
  assert.equal(b.get('shipping_address_collection[allowed_countries][0]'), 'US');
  assert.equal(b.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), '555');
  assert.equal(b.get('automatic_tax[enabled]'), 'false');
});

test('the checkout function trusts the same address the site is published at', () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const worker = read('../workers/checkout/wrangler.toml').match(/^SITE_URL = "(.+)"/m)?.[1];
  assert.equal(worker, read('../astro.config.mjs').match(/site: '(.+)'/)?.[1]);
  assert.equal(worker, read('../src/config/site.ts').match(/url: '(.+)'/)?.[1]);
});

test('a changed price or malformed request never reaches Stripe', async () => {
  assert.equal((await post('/checkout', { items: [line], expectedSubtotal: 1 })).status, 409);
  assert.equal((await post('/checkout', '{oops')).status, 400);
  assert.equal(calls.length, 0);
});

test('order lookup shares only what the page needs', async () => {
  const get = (id: string) => worker.fetch(new Request(`https://fn.test/order?session_id=${id}`), env);
  session.customer_details = { email: 'private@example.com' };
  assert.deepEqual(await (await get('cs_test_1')).json(), { paid: true, status: 'complete', total: 2777, test: true });
  assert.equal((await get('../customers')).status, 400);
});

test('webhook: genuine paid order is marked, unpaid is not', async () => {
  const s = signed({ type: 'checkout.session.completed', data: { object: { id: 'cs_test_1' } } });
  assert.equal((await post('/webhook', s.payload, env, s.headers)).status, 200);
  assert.ok(calls.some((c) => c.url.endsWith('/payment_intents/pi_1') && c.body?.get('metadata[woodfox_order]')));
  calls = [];
  session.payment_status = 'unpaid';
  assert.equal((await post('/webhook', s.payload, env, s.headers)).status, 200);
  assert.ok(!calls.some((c) => c.url.includes('payment_intents')));
});

test('webhook: forged, altered, old or unsigned messages are rejected', async () => {
  const event = { type: 'checkout.session.completed', data: { object: { id: 'cs_test_1' } } };
  const forged = signed(event, 'wrong');
  const old = signed(event, 'whsec_fake', Math.floor(Date.now() / 1000) - 301);
  const good = signed(event);
  assert.equal((await post('/webhook', forged.payload, env, forged.headers)).status, 400);
  assert.equal((await post('/webhook', old.payload, env, old.headers)).status, 400);
  assert.equal((await post('/webhook', good.payload + ' ', env, good.headers)).status, 400);
  assert.equal((await post('/webhook', good.payload)).status, 400);
  assert.equal(calls.length, 0);
  assert.equal(await verifySignature('x', 't=abc,v1=', 's'), false);
});
