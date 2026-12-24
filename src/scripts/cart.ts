/**
 * Cart storage. The cart is kept in the visitor's own browser (localStorage), so
 * it survives page changes and refreshes. No accounts or server.
 * The rules live in src/lib/cart-lines.ts.
 */
import { products } from '../data/catalog';
import { commerce } from '../config/site';
import { changeQty, count, isValidLine, mergeLine, type Line } from '../lib/cart-lines';

const KEY = 'woodfox-cart-v2';
/** Used only if the browser blocks storage; the cart then lasts for this page. */
let memory: Line[] = [];
let blocked = false;

/** Lines that can no longer be chosen, or have been tampered with, are dropped. */
export function getCart(): Line[] {
  let raw: unknown = memory;
  if (!blocked) {
    try {
      raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch {
      raw = [];
    }
  }
  return Array.isArray(raw) ? raw.filter((l) => isValidLine(l, products, commerce.mode)) : [];
}

function save(lines: Line[]) {
  memory = lines;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    blocked = true;
  }
  document.dispatchEvent(new CustomEvent('cart:change'));
}

/** Returns how many were added: fewer than asked for if the per-item limit is reached. */
export function addLine(line: Line) {
  if (!isValidLine(line, products, commerce.mode)) return 0;
  const { lines, added } = mergeLine(getCart(), line);
  save(lines);
  return added;
}
export const setQty = (key: string, qty: number) => save(changeQty(getCart(), key, qty));
export const clearCart = () => save([]);

/* Header badge ----------------------------------------------------------- */
function renderBadge() {
  const n = count(getCart());
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
    el.closest('a')?.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`);
  });
}
renderBadge();
document.addEventListener('cart:change', renderBadge);
// Keep up with changes made in another tab, and with the browser's Back button.
const refresh = () => document.dispatchEvent(new CustomEvent('cart:change'));
window.addEventListener('storage', (e) => (e.key === KEY || e.key === null) && refresh());
window.addEventListener('pageshow', (e) => e.persisted && refresh());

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
  el.innerHTML = `<span></span><a href="/cart/">View cart →</a>`;
  el.querySelector('span')!.textContent = message;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el!.classList.remove('is-visible'), 5000);
}
