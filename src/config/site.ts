/**
 * Site-wide settings for Woodfox Coffee.
 *
 * One place to change company details, navigation, form delivery, the hero
 * video and whether online ordering is switched on. Values marked
 * OWNER TO CONFIRM must be checked before they are relied on.
 */

export const site = {
  /** Consumer-facing brand. */
  name: 'Woodfox Coffee',
  /** Registered business name (business plan, §2). */
  legalName: 'Woodfox Coffee Company',
  shortName: 'Woodfox',
  url: 'https://www.woodfoxcoffee.com',
  tagline: 'Coffee you can actually taste.',
  description:
    'Specialty coffee from Woodfox Coffee in Houston, Texas. First coffees coming soon.',

  /** General and public contact. */
  email: 'hello@woodfoxcoffee.com',
  /** Orders, shipping and wholesale. */
  ordersEmail: 'orders@woodfoxcoffee.com',
  emailHref: 'mailto:hello@woodfoxcoffee.com',
  ordersHref: 'mailto:orders@woodfoxcoffee.com',
  emailConfirmed: true,

  city: 'Houston',
  region: 'Texas',
  location: 'Houston, Texas',

  /** Confirmed profiles only (see `socialAccounts` below). */
  get social() {
    return socialAccounts.filter((s) => s.href).map((s) => ({ label: s.label, handle: s.handle, href: s.href }));
  },
};

/**
 * Social profiles. An account appears on the site only once `href` is filled in,
 * so planned accounts can wait here without showing a broken link.
 */
export const socialAccounts: { label: string; handle: string; href: string }[] = [
  { label: 'Instagram', handle: '@woodfox_coffee', href: 'https://www.instagram.com/woodfox_coffee/' },
  { label: 'TikTok', handle: '', href: '' }, // OWNER TO CONFIRM
  { label: 'Facebook', handle: '', href: '' }, // OWNER TO CONFIRM
  { label: 'LinkedIn', handle: '', href: '' }, // OWNER TO CONFIRM
];

/** Main navigation. The homepage is the shop, so "Shop" goes to the coffees on it. */
export const nav = [
  { label: 'Shop', href: '/#shop' },
  { label: 'Why Woodfox', href: '/why-woodfox/' },
  { label: 'Contact', href: '/contact/' },
];

/** Which menu item to underline. The homepage and every coffee page count as the shop. */
export const isCurrentNav = (href: string, pathname: string) => {
  const path = pathname.replace(/\/?$/, '/');
  return href === '/#shop' ? path === '/' || path.startsWith('/coffee/') : path === href;
};

export const legal = [
  { label: 'Privacy Policy', short: 'Privacy', href: '/privacy/' },
  { label: 'Terms & Conditions', short: 'Terms', href: '/terms/' },
  { label: 'Shipping Policy', short: 'Shipping', href: '/shipping/' },
  { label: 'Returns & Refunds', short: 'Returns', href: '/returns/' },
];

/**
 * Form delivery.
 *
 * With no endpoint set, the contact form opens the visitor's email app with
 * their message addressed by topic: general to `site.email`, orders and
 * wholesale to `site.ordersEmail`. To receive submissions directly, paste a
 * form-service URL here (Formspree, Basin, etc.). See docs/FORMS.md.
 */
export const forms = {
  contact: '',
};

/** Homepage hero video: Woodfox's own harvest film, re-encoded to 1080p (~8 MB). */
export const heroVideo = {
  src: '/media/video/hero-harvest-1080.mp4',
  type: 'video/mp4',
};

/**
 * Online ordering.
 *
 *  prelaunch  What the public site uses today. Coffees show as "Coming soon" and
 *             "Price at launch". The cart works, but there is no checkout.
 *  test       Only on your own computer: `npm run dev:shop` (sample prices, no
 *             checkout) or `npm run dev:stripe` (also tries Stripe test mode).
 *             A built or published site can never be in this mode.
 *  live       Only when `launch.open` is true AND `launch.checkoutUrl` is set.
 *
 * See docs/COMMERCE.md before changing `launch`.
 */
const launch = {
  open: false,
  /** Address of the deployed checkout function (workers/checkout). */
  checkoutUrl: '',
};

export type ShopMode = 'prelaunch' | 'test' | 'live';

const mode: ShopMode =
  import.meta.env.DEV && ['shoptest', 'stripetest'].includes(import.meta.env.MODE)
    ? 'test'
    : launch.open && launch.checkoutUrl
      ? 'live'
      : 'prelaunch';

export const commerce = {
  mode,
  /** Can a customer go on to pay? False on the public site until launch. */
  checkoutOpen: mode === 'live' || (mode === 'test' && import.meta.env.MODE === 'stripetest'),
  checkoutUrl: mode === 'test' ? 'http://localhost:8787' : launch.checkoutUrl,
  currency: 'USD',
};
