// Shared helpers for building screens.

// Escape text before putting it into HTML. Every value that could come from
// saved data or a typed field must pass through this.
export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// actionHtml is optional trusted markup (a small button across from the title).
export function heading(title, subtitle, actionHtml = '') {
  const text = `<h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}`;
  return actionHtml
    ? `<div class="view-heading has-action"><div class="view-heading-text">${text}</div>${actionHtml}</div>`
    : `<div class="view-heading">${text}</div>`;
}

// iconHtml is trusted markup from icons.js; title and text are escaped.
export function emptyState(iconHtml, title, text) {
  return `<section class="card empty"><span class="empty-icon">${iconHtml}</span><h2>${esc(title)}</h2><p>${esc(text)}</p></section>`;
}

// The device's local date, e.g. "Saturday, November 14".
export function todayLabel(date = new Date()) {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// True when running from the Home Screen rather than in a browser tab.
export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

// iPadOS reports itself as a Mac, so touch support is checked too.
export function isIOS() {
  const ua = window.navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1);
}

// A short message above the tab bar. With an action (like Undo), it stays
// longer and shows a button; tapping it runs the action and closes the toast.
export function toast(message, { action, onAction, duration } = {}) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.innerHTML = `<span class="toast-text">${esc(message)}</span>${action ? `<button type="button" class="toast-action">${esc(action)}</button>` : ''}`;
  el.classList.toggle('has-action', Boolean(action));
  el.classList.add('show');
  clearTimeout(toast.timer);
  const hide = () => { el.classList.remove('show'); clearTimeout(toast.timer); };
  if (action) {
    el.querySelector('.toast-action').addEventListener('click', () => { hide(); onAction(); }, { once: true });
  }
  toast.timer = setTimeout(hide, duration || (action ? 7000 : 3200));
}

// Closes the toast now (for example when a form opens over it).
export function hideToast() {
  const el = document.getElementById('toast');
  if (el) el.classList.remove('show');
  clearTimeout(toast.timer);
}

// "Nov 14, 2026" from an ISO time or a YYYY-MM-DD date, in local time.
export function shortDate(value) {
  if (!value) return '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

// Copies text to the clipboard. Must be called straight from a tap or click
// (Safari only allows it during one). Falls back to the older copy command
// if the Clipboard API isn't available. Resolves true if it worked.
export async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the older way.
    }
  }
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.position = 'fixed';
  box.style.opacity = '0';
  document.body.append(box);
  box.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  box.remove();
  return ok;
}

// The data-focus name of whatever has focus inside el, so a redrawn screen
// can put focus back on the same button.
export function focusedKey(el) {
  const active = document.activeElement;
  return active && el && el.contains(active) && active.dataset ? active.dataset.focus || null : null;
}

export function restoreFocus(el, key) {
  if (!key || !el) return;
  const target = [...el.querySelectorAll('[data-focus]')].find((x) => x.dataset.focus === key);
  if (target) target.focus({ preventScroll: true });
}

// Small settings in localStorage. It can be missing or throw (private
// browsing, storage limits), so failures fall back quietly.
export const prefs = {
  get(key, fallback = null) {
    try {
      const value = window.localStorage.getItem(`timeable.${key}`);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(`timeable.${key}`, JSON.stringify(value));
    } catch {
      // Not critical: the setting just won't be remembered.
    }
  },
};
