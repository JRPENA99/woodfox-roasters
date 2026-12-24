/**
 * Cart, stored in the visitor's browser (localStorage). No accounts or server.
 * Checkout hands these lines to the payment provider (see src/pages/checkout.astro).
 */
import { getProduct, grinds, isBuyable, subscription } from '../data/catalog';

export type Line = {
  id: string;
  size: string;
  grind: string | null;
  qty: number;
  /** Subscription frequency id, or null for a one-time purchase. */
  sub: string | null;
};

const KEY = 'woodfox-cart-v1';
const MAX_QTY = 20;

/** Drops anything saved earlier that can't be bought any more, or has been tampered with. */
const isValid = (l: Line) => {
  const p = getProduct(l?.id);
  const size = p?.sizes.find((s) => s.id === l.size);
  return (
    !!p && !!size && isBuyable(p, size) &&
    grinds.some((g) => g.id === l.grind) &&
    Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY &&
    (l.sub === null || (subscription.enabled && subscription.frequencies.some((f) => f.id === l.sub)))
  );
};

export const keyOf = (l: Line) => [l.id, l.size, l.grind ?? '-', l.sub ?? 'once'].join('|');

export function getCart(): Line[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter(isValid) : [];
  } catch {
    return [];
  }
}

function save(lines: Line[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* storage unavailable: cart lasts for this page only */
  }
  document.dispatchEvent(new CustomEvent('cart:change', { detail: lines }));
}

export function addLine(line: Line) {
  if (!isValid(line)) return false;
  const lines = getCart();
  const existing = lines.find((l) => keyOf(l) === keyOf(line));
  if (existing) existing.qty = Math.min(existing.qty + line.qty, MAX_QTY);
  else lines.push(line);
  save(lines);
  return true;
}

export function setQty(key: string, qty: number) {
  const lines = getCart()
    .map((l) => (keyOf(l) === key ? { ...l, qty: Math.max(0, Math.min(qty, MAX_QTY)) } : l))
    .filter((l) => l.qty > 0);
  save(lines);
}

export function clearCart() {
  save([]);
}

/** Unit price in cents for a line, including the subscription discount. */
export function unitPrice(l: Line) {
  const p = getProduct(l.id);
  const size = p?.sizes.find((s) => s.id === l.size) ;
  if (!size) return 0;
  const base = size.price ?? 0;
  return l.sub ? Math.round(base * (1 - subscription.discount)) : base;
}

export const count = (lines = getCart()) => lines.reduce((n, l) => n + l.qty, 0);

/* Header badge ----------------------------------------------------------- */
function renderBadge() {
  const n = count();
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
    el.closest('a')?.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`);
  });
}
renderBadge();
document.addEventListener('cart:change', renderBadge);
window.addEventListener('storage', (e) => e.key === KEY && renderBadge());

let toastTimer: number | undefined;
export function toast(message: string) {
  let el = document.querySelector<HTMLElement>('[data-toast]');
  if (!el) {
    el = document.createElement('div');
    el.dataset.toast = '';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.innerHTML = `<span></span><a href="/checkout/">View cart →</a>`;
  el.querySelector('span')!.textContent = message;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el!.classList.remove('is-visible'), 3500);
}
