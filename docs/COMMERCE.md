# Online store and Stripe checkout

**Today: pre-launch.** Coffees show as "Coming soon", nothing can be added to a cart, and no payment
can be started. The cart and Stripe checkout are built and tested, but not connected or switched on.

## How it works

1. The customer picks coffees on the Woodfox site. The cart is kept in their own browser.
2. "Check out securely" sends the cart to a small **checkout function** (`workers/checkout`).
3. The function looks up the prices itself, then asks Stripe for a payment page.
4. The customer pays on Stripe's page and returns to `/order-confirmed/`.
5. Stripe sends the function a signed message (a "webhook"). It marks the payment in Stripe as
   `woodfox_order: paid - ready to roast`. Orders are managed in the Stripe dashboard.

The website is hosted on GitHub Pages, which can't keep secrets. That is the only reason the
separate function exists. It is written for Cloudflare Workers.

## Where things are

| What | File |
| --- | --- |
| Coffees, sizes and prices | `src/data/products.ts` |
| Made-up test prices (local only) | `src/data/testPrices.ts` |
| Shipping choices and rates | `workers/checkout/shipping.ts` |
| Ordering switch | `launch` in `src/config/site.ts` |
| Checkout function | `workers/checkout/index.ts` |
| Automated tests | `tests/checkout.test.ts` |

## Safety locks

- Test prices only exist while running `npm run dev:shop`. A built site can't use them.
- The function refuses live Stripe keys unless `ALLOW_LIVE_PAYMENTS` is `"true"`.
- With a live key it uses real prices only, and refuses orders until real shipping rates are set.
- Prices sent by a browser are never used.

## Try it on your computer

Two terminals:

```bash
npm run dev:shop        # the site with test prices, http://localhost:4322
npm run dev:checkout    # the checkout function, http://localhost:8787
```

Without a Stripe key, checkout says payments aren't connected. To see Stripe's test page, copy
`.env.checkout.example` to `.env.checkout`, paste in a **test** secret key (starts `sk_test_`), and
restart the second command. Pay with Stripe's test card `4242 4242 4242 4242`, any future date, any CVC.

## Adding a real coffee

In `src/data/products.ts` fill in origin, region, species, variety, process, roast, notes and
description. Set `status: 'available'`, and on each size you sell set `price` in cents (`2000` is $20)
and `available: true`. To mark something sold out, set `status: 'sold-out'`.

**Whenever a price or availability changes, publish the site and redeploy the function.** If only one
is updated, checkout stops with "A price has changed" rather than charging the wrong amount.

## Going live (needs the owner's approval)

1. Create the Stripe account in the business name and finish its verification.
2. Set real shipping rates in `workers/checkout/shipping.ts`.
3. Decide on sales tax with an accountant. For automatic tax, set up Stripe Tax, then set
   `AUTOMATIC_TAX = "true"` in `workers/checkout/wrangler.toml`.
4. Create a Cloudflare account. From `workers/checkout`, run `npx wrangler deploy`, then
   `npx wrangler secret put STRIPE_SECRET_KEY`.
5. In Stripe, add a webhook to `<function address>/webhook` for `checkout.session.completed` and
   `checkout.session.async_payment_succeeded`. Save its secret with
   `npx wrangler secret put STRIPE_WEBHOOK_SECRET`.
6. Do all of the above in Stripe **test mode** first and place test orders.
7. Turn on receipt emails in Stripe and set orders@woodfoxcoffee.com as the support address.
8. Finish the Shipping and Returns pages (drafts in `docs/policy-drafts/`), Terms and Privacy.
9. Only then: swap in live keys, set `ALLOW_LIVE_PAYMENTS = "true"`, set `launch.open` to `true` with
   the function address in `src/config/site.ts`, and publish.

Subscriptions are planned but off. The checkout function refuses them.
