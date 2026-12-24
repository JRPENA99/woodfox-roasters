/** Runs the checkout function on this computer at http://localhost:8787, for testing only. */
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import worker from '../workers/checkout/index.ts';

if (existsSync('.env.checkout')) process.loadEnvFile('.env.checkout');
const env = {
  // Set SITE_URL if the shop had to start on a different port.
  SITE_URL: process.env.SITE_URL ?? 'http://localhost:4322',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
  AUTOMATIC_TAX: process.env.AUTOMATIC_TAX,
  // Real payments can never be turned on from this local server.
  ALLOW_LIVE_PAYMENTS: 'false',
};

createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const hasBody = !['GET', 'HEAD'].includes(req.method);
  const response = await worker.fetch(
    new Request(`http://localhost:8787${req.url}`, { method: req.method, headers: req.headers, body: hasBody ? Buffer.concat(chunks) : undefined }),
    env,
  );
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(8787, '127.0.0.1', () => {
  console.log('Checkout function: http://localhost:8787');
  console.log(env.STRIPE_SECRET_KEY?.includes('_test_') ? 'Stripe TEST key found.' : 'No Stripe test key yet: checkout will say payments aren’t connected.');
});
