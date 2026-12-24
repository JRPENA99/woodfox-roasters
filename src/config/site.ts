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
    'Shop small-batch specialty coffee from Woodfox Coffee in Houston, Texas. Light-to-medium roasts, with the first bags coming soon.',

  /** General and public contact. */
  email: 'hello@woodfoxcoffee.com',
  /** Orders, shipping and wholesale. */
  ordersEmail: 'orders@woodfoxcoffee.com',
  emailHref: 'mailto:hello@woodfoxcoffee.com',
  ordersHref: 'mailto:orders@woodfoxcoffee.com',
  emailConfirmed: true,
  phone: '713-742-2709',
  phoneHref: 'tel:+17137422709',
  phoneE164: '+17137422709',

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

/** Main navigation. "Home" is the logo (and appears in the mobile menu). */
export const nav = [
  { label: 'Shop', href: '/coffee/' },
  { label: 'Why Woodfox', href: '/why-woodfox/' },
  { label: 'Lab Results', href: '/lab-results/' },
  { label: 'Our Story', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

/** Shown in the footer and mobile menu, but not the main bar. */
export const secondaryNav = [{ label: 'Wholesale', href: '/wholesale/' }];

export const legal = [
  { label: 'Privacy Policy', href: '/privacy/' },
  { label: 'Terms & Conditions', href: '/terms/' },
  { label: 'Shipping Policy', href: '/shipping/' },
  { label: 'Returns & Refunds', href: '/returns/' },
];

/**
 * Form delivery.
 *
 * With no endpoint set, contact and wholesale forms open the visitor's email
 * app with their message addressed by category: general and collaboration
 * messages to `site.email`, wholesale and order/shipping messages to
 * `site.ordersEmail` (a working delivery
 * method that needs no third-party service). To receive submissions directly,
 * paste a form-service URL here (Formspree, Basin, etc.). See docs/FORMS.md.
 */
export const forms = {
  contact: '',
  wholesale: '',
};

/** Homepage hero video: Woodfox's own harvest film, re-encoded to 1080p (~8 MB). */
export const heroVideo = {
  src: '/media/video/hero-harvest-1080.mp4',
  type: 'video/mp4',
};

/**
 * Online ordering.
 *
 *  prelaunch  What the public site uses today. Coffees show as "Coming soon",
 *             nothing can be added to a cart, and no payment can be started.
 *  test       Only on your own computer, with `npm run dev:shop`. Uses made-up
 *             test prices so the cart and checkout can be tried. A built or
 *             published site can never be in this mode.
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
  import.meta.env.DEV && import.meta.env.MODE === 'shoptest'
    ? 'test'
    : launch.open && launch.checkoutUrl
      ? 'live'
      : 'prelaunch';

export const commerce = {
  mode,
  /** True when the cart works (test or live). */
  enabled: mode !== 'prelaunch',
  checkoutUrl: mode === 'test' ? 'http://localhost:8787' : launch.checkoutUrl,
  currency: 'USD',
};
