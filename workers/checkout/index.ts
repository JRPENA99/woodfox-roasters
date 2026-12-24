/**
 * Woodfox checkout function (Cloudflare Worker). NOT DEPLOYED.
 *
 *   POST /checkout             cart in, Stripe-hosted payment page address out
 *   GET  /order?session_id=…   lets the thank-you page confirm payment went through
 *   POST /webhook              Stripe tells us, with a signature, that an order was paid
 *
 * The website is static and can't keep secrets, so this small function holds
 * the Stripe key. Prices come from src/data/products.ts, never from the browser.
 *
 * TEST ONLY: live Stripe keys are refused unless ALLOW_LIVE_PAYMENTS is "true".
 * Setup: docs/COMMERCE.md
 */
import { products } from '../../src/data/products.ts';
import { withTestPrices } from '../../src/data/testPrices.ts';
import { buildOrder } from '../../src/lib/order.ts';
import { countries, shipping } from './shipping.ts';

export type Env = {
  SITE_URL: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  /** "true" only after the owner approves real payments. */
  ALLOW_LIVE_PAYMENTS?: string;
  /** "true" once Stripe Tax is set up in the Stripe dashboard. */
  AUTOMATIC_TAX?: string;
};

const STRIPE = 'https://api.stripe.com/v1';
/** Stripe's tax category "Food for Non-Immediate Consumption". Accountant to confirm. */
const TAX_CODE = 'txcd_40040000';
const SIGNATURE_TOLERANCE_SECONDS = 300;

type KeyMode = 'test' | 'live' | null;

export function keyMode(env: Env): KeyMode {
  const key = env.STRIPE_SECRET_KEY ?? '';
  if (/^(sk|rk)_test_/.test(key)) return 'test';
  if (/^(sk|rk)_live_/.test(key) && env.ALLOW_LIVE_PAYMENTS === 'true') return 'live';
  return null;
}

async function stripe(env: Env, path: string, body?: URLSearchParams) {
  const res = await fetch(`${STRIPE}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body,
  });
  const data = (await res.json()) as any;
  if (!res.ok) {
    // Details go to the private log, not to the customer.
    console.error('Stripe error', res.status, data?.error?.type, data?.error?.message);
    throw new Error('stripe');
  }
  return data;
}

async function createCheckout(request: Request, env: Env, mode: 'test' | 'live') {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return { status: 400, data: { error: 'That request wasn’t valid.' } };
  }

  const order = buildOrder(body?.items, mode === 'test' ? withTestPrices(products) : products);
  if (!order.ok) return { status: 400, data: { error: order.error } };
  // If the page was open while a price changed, say so instead of surprising the customer.
  if (body.expectedSubtotal !== order.subtotal)
    return { status: 409, data: { error: 'A price has changed. Please refresh the page and check your cart.' } };

  const rates = shipping[mode];
  if (!rates.length) return { status: 503, data: { error: 'Checkout isn’t open yet.' } };

  const form = new URLSearchParams({
    mode: 'payment',
    success_url: `${env.SITE_URL}/order-confirmed/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.SITE_URL}/checkout/`,
    'phone_number_collection[enabled]': 'true',
    'automatic_tax[enabled]': String(env.AUTOMATIC_TAX === 'true'),
  });
  countries.forEach((c, i) => form.set(`shipping_address_collection[allowed_countries][${i}]`, c));
  order.items.forEach((item, i) => {
    const p = `line_items[${i}]`;
    form.set(`${p}[quantity]`, String(item.quantity));
    form.set(`${p}[price_data][currency]`, 'usd');
    form.set(`${p}[price_data][unit_amount]`, String(item.unitAmount));
    form.set(`${p}[price_data][tax_behavior]`, 'exclusive');
    form.set(`${p}[price_data][product_data][name]`, `${item.name}, ${item.size}`);
    form.set(`${p}[price_data][product_data][description]`, item.grind);
    form.set(`${p}[price_data][product_data][tax_code]`, TAX_CODE);
    form.set(`${p}[price_data][product_data][metadata][product_id]`, item.id);
  });
  rates.forEach((r, i) => {
    const p = `shipping_options[${i}][shipping_rate_data]`;
    form.set(`${p}[type]`, 'fixed_amount');
    form.set(`${p}[display_name]`, r.label);
    form.set(`${p}[fixed_amount][amount]`, String(r.amount));
    form.set(`${p}[fixed_amount][currency]`, 'usd');
    form.set(`${p}[tax_behavior]`, 'exclusive');
    form.set(`${p}[delivery_estimate][minimum][unit]`, 'business_day');
    form.set(`${p}[delivery_estimate][minimum][value]`, String(r.minDays));
    form.set(`${p}[delivery_estimate][maximum][unit]`, 'business_day');
    form.set(`${p}[delivery_estimate][maximum][value]`, String(r.maxDays));
  });

  const session = await stripe(env, '/checkout/sessions', form);
  return { status: 200, data: { url: session.url } };
}

/** Only what the thank-you page needs. No names, addresses or emails. */
async function orderStatus(url: URL, env: Env) {
  const id = url.searchParams.get('session_id') ?? '';
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return { status: 400, data: { error: 'Order not found.' } };
  const s = await stripe(env, `/checkout/sessions/${id}`);
  return { status: 200, data: { paid: s.payment_status === 'paid', status: s.status, total: s.amount_total, test: !s.livemode } };
}

/** Checks a webhook really came from Stripe (docs.stripe.com/webhooks, "Verify manually"). */
export async function verifySignature(payload: string, header: string, secret: string, now = Date.now() / 1000) {
  const parts = header.split(',').map((p) => p.trim().split('='));
  const t = parts.find(([k]) => k === 't')?.[1] ?? '';
  const signatures = parts.filter(([k]) => k === 'v1').map(([, v]) => v ?? '');
  if (!/^\d+$/.test(t) || Math.abs(now - Number(t)) > SIGNATURE_TOLERANCE_SECONDS) return false;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const sig of signatures) {
    if (!/^[0-9a-f]{64}$/i.test(sig)) continue;
    const bytes = Uint8Array.from(sig.match(/../g)!, (h) => parseInt(h, 16));
    // subtle.verify compares in constant time.
    if (await crypto.subtle.verify('HMAC', key, bytes, enc.encode(`${t}.${payload}`))) return true;
  }
  return false;
}

/**
 * Marks a paid order in Stripe, where the owner already sees every order.
 * Safe to run twice: Stripe may send the same event more than once.
 * Future: also notify a shipping tool or print a packing slip from here.
 */
async function fulfil(session: any, env: Env) {
  if (!session.payment_intent) return;
  await stripe(
    env,
    `/payment_intents/${session.payment_intent}`,
    new URLSearchParams({ 'metadata[woodfox_order]': 'paid - ready to roast', 'metadata[checkout_session]': session.id }),
  );
}

async function webhook(request: Request, env: Env) {
  if (!env.STRIPE_WEBHOOK_SECRET) return new Response('Webhook not configured', { status: 503 });
  const payload = await request.text();
  if (!(await verifySignature(payload, request.headers.get('Stripe-Signature') ?? '', env.STRIPE_WEBHOOK_SECRET)))
    return new Response('Invalid signature', { status: 400 });

  const event = JSON.parse(payload);
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    // Look the order up again rather than relying on the message alone.
    const session = await stripe(env, `/checkout/sessions/${event.data.object.id}`);
    if (session.payment_status === 'paid') await fulfil(session, env);
  }
  return new Response('ok');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const headers = {
      'Access-Control-Allow-Origin': env.SITE_URL,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store',
      Vary: 'Origin',
    };
    const reply = ({ status, data }: { status: number; data: unknown }) => Response.json(data, { status, headers });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

    const mode = keyMode(env);
    if (!mode) return reply({ status: 503, data: { error: 'Payments aren’t connected yet, so nothing was charged.' } });

    try {
      const route = `${request.method} ${url.pathname}`;
      if (route === 'POST /checkout') return reply(await createCheckout(request, env, mode));
      if (route === 'GET /order') return reply(await orderStatus(url, env));
      // A failure here returns 502, so Stripe tries again later.
      if (route === 'POST /webhook') return await webhook(request, env);
      return reply({ status: 404, data: { error: 'Not found' } });
    } catch (e) {
      console.error(e);
      return reply({ status: 502, data: { error: 'We couldn’t reach our payment provider. Please try again.' } });
    }
  },
};
