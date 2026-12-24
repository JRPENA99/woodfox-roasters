# Contact details, forms and email routing

## Addresses

| Purpose | Address |
| --- | --- |
| General and public contact | hello@woodfoxcoffee.com |
| Orders and wholesale | orders@woodfoxcoffee.com |

All are set once in `src/config/site.ts` (`email`, `ordersEmail`) and reused in
the menu, footer, contact page, policies and structured data.

## How the forms deliver today

There is **no form service or email provider connected** to this static site. On submit, a form
validates the input and then opens the visitor's own email app with the message addressed by category:

| Form / category | Delivered to |
| --- | --- |
| Contact → General | hello@woodfoxcoffee.com |
| Contact → Orders | orders@woodfoxcoffee.com |
| Contact → Wholesale & business | orders@woodfoxcoffee.com |

The routing lives in `src/components/InquiryForm.astro` (`data-mailto` on each topic)
and `src/scripts/site.ts`. Spam protection: hidden honeypot field, length limits, control-character
stripping. States: validation errors, "Opening your email app…", and a confirmation that includes the
address in case no email app opened.

## Recommended: receive submissions directly

Visitors without a desktop email app can't use the email-app method. To receive submissions without it,
create a form in a form service (e.g. Formspree) that notifies `hello@woodfoxcoffee.com`, and paste its
address into `forms.contact` in `src/config/site.ts`. Add a rule there to forward messages to
`orders@woodfoxcoffee.com` when `topic` is `orders` or `wholesale`.

## Transactional email (order confirmations, shipping updates)

Not applicable yet: online ordering is off, so nothing is sent. When Stripe is set up, configure in its
dashboard:

- customer emails' **reply-to** (or verified sender) = `orders@woodfoxcoffee.com`
- internal new-order notifications → `orders@woodfoxcoffee.com`
- sender-domain authentication (SPF/DKIM) for woodfoxcoffee.com, as the provider instructs

## Mailboxes

Both inboxes must exist at your email host. This repository can't create or verify mailboxes or DNS
mail records (MX, SPF, DKIM).
