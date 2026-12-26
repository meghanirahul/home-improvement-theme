/**
 * core--utils.js — General-purpose utility functions shared across modules.
 *
 * Requirements: JS-007 (AbortController pattern for trapFocus),
 *               JS-013 (utility belt — debounce, throttle, uid, qs, qsa),
 *               QA-008 (accessible announcer).
 *
 * @module core--utils
 */

// ─── Timing helpers ───────────────────────────────────────────────────────────

/**
 * Standard trailing debounce. The returned wrapper exposes a `.cancel()`
 * method to clear a pending invocation.
 *
 * @param {Function} fn    - Function to debounce.
 * @param {number}   delay - Milliseconds to wait after last call.
 * @returns {Function & { cancel: Function }}
 */
export function debounce(fn, delay) {
  let timer;
  function wrapper(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  }
  wrapper.cancel = () => clearTimeout(timer);
  return wrapper;
}

/**
 * Leading-edge time-throttle. The wrapped function fires immediately on the
 * first call, then ignores further calls until `limit` ms have elapsed.
 *
 * @param {Function} fn    - Function to throttle.
 * @param {number}   limit - Minimum ms between invocations.
 * @returns {Function}
 */
export function throttle(fn, limit) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

// ─── ID generator ─────────────────────────────────────────────────────────────

/**
 * Returns a simple, unique-enough string ID suitable for ARIA attributes.
 * Not cryptographically random; do not use for security purposes.
 *
 * @param {string} [prefix='tw'] - ID prefix.
 * @returns {string}  e.g. "tw-3f9a2b7"
 */
export function uid(prefix = 'tw') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

// ─── DOM helpers ──────────────────────────────────────────────────────────────

/**
 * querySelector shorthand with configurable root.
 *
 * @param {string}        selector
 * @param {Element|Document} [root=document]
 * @returns {Element|null}
 */
export function qs(selector, root = document) {
  return root.querySelector(selector);
}

/**
 * querySelectorAll shorthand — always returns a plain Array.
 *
 * @param {string}        selector
 * @param {Element|Document} [root=document]
 * @returns {Element[]}
 */
export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

// ─── Focus trap ───────────────────────────────────────────────────────────────

/** CSS selector matching all natively focusable elements. */
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Traps keyboard focus within `container` for the duration of an overlay.
 * Tab and Shift+Tab wrap around the focusable children.
 * Uses an AbortController internally; call the returned cleanup function to
 * remove the trap when the overlay closes.
 *
 * If no focusable children exist, `container` itself receives focus
 * (tabindex="-1" is set temporarily).
 *
 * @param {Element} container       - The element to trap focus within.
 * @param {Object}  [options={}]    - Reserved for future options.
 * @returns {Function}              - Cleanup function — call to release trap.
 */
export function trapFocus(container, options = {}) {
  const ac = new AbortController();
  const signal = ac.signal;

  function getFocusable() {
    return Array.from(container.querySelectorAll(FOCUSABLE)).filter((el) => {
      return !el.closest('[hidden]') && el.offsetParent !== null;
    });
  }

  const focusable = getFocusable();
  if (focusable.length === 0) {
    // Nothing to trap — focus the container itself.
    if (!container.hasAttribute('tabindex')) {
      container.setAttribute('tabindex', '-1');
    }
    container.focus();
  } else {
    focusable[0].focus();
  }

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Tab') return;
      const els = getFocusable();
      if (els.length === 0) return;

      const first = els[0];
      const last = els[els.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    { signal }
  );

  return function cleanup() {
    ac.abort();
  };
}

// ─── ARIA live announcer ──────────────────────────────────────────────────────

/**
 * Announces a message to screen readers via an ARIA live region.
 * Creates (or reuses) a visually-hidden `role="status"` element.
 * Never throws — accessibility enhancements must not break the page.
 *
 * @param {string} message      - Text to announce.
 * @param {number} [delay=50]   - Delay (ms) before setting textContent
 *                                (gives AT time to register the element).
 */
export function announcePolitely(message, delay = 50) {
  try {
    let announcer = document.getElementById('theme-announcer');
    if (!announcer) {
      announcer = document.createElement('div');
      announcer.id = 'theme-announcer';
      announcer.setAttribute('role', 'status');
      announcer.setAttribute('aria-live', 'polite');
      announcer.setAttribute('aria-atomic', 'true');
      announcer.classList.add('visually-hidden');
      document.body.appendChild(announcer);
    }

    // Clear first so the same message re-announces correctly.
    announcer.textContent = '';

    setTimeout(() => {
      try {
        announcer.textContent = message;
        // Auto-clear after 3 s so the region does not re-read on page changes.
        setTimeout(() => {
          announcer.textContent = '';
        }, 3000);
      } catch (_) {
        // Silently swallow — AT still received the message.
      }
    }, delay);
  } catch (_) {
    // Never throw from an accessibility helper.
  }
}


// ─── Scroll lock (DOM wrappers) ───────────────────────────────────────────────
// Pure counter lives in core--ui-logic.js (Node-safe). These wrappers handle
// the DOM side-effects: data-scroll-locked attribute + scrollbar gap variable.

import { acquireScrollLock, releaseScrollLock } from '@ironwood/core--ui-logic';

/**
 * Lock page scroll on behalf of `owner`.
 * Idempotent: calling twice with the same owner only locks once.
 * Sets `data-scroll-locked` on <html> and `--scroll-lock-gap` to the
 * current scrollbar width so layout does not shift.
 *
 * @param {string} owner - Unique token (e.g. element id or component name).
 */
export function lockScroll(owner) {
  const firstLock = acquireScrollLock(owner);
  if (firstLock) {
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--scroll-lock-gap', `${gap}px`);
    document.documentElement.setAttribute('data-scroll-locked', '');
  }
}

/**
 * Release a scroll lock held by `owner`.
 * Idempotent: calling with an unknown owner is a silent no-op.
 * Removes `data-scroll-locked` only when no other owner holds a lock.
 *
 * @param {string} owner - Token passed to lockScroll.
 */
export function unlockScroll(owner) {
  const lastLock = releaseScrollLock(owner);
  if (lastLock) {
    document.documentElement.removeAttribute('data-scroll-locked');
    document.documentElement.style.removeProperty('--scroll-lock-gap');
  }
}

// ─── Busy state (aria-busy ref-counted per element) ──────────────────────────

import { createOwnerCounter } from '@ironwood/core--ui-logic';

/**
 * WeakMap<Element, { counter: ReturnType<createOwnerCounter> }>
 * Tracks active busy-owners per DOM element.
 */
const _busyMap = new WeakMap();

function _ensureBusyEntry(el) {
  if (!_busyMap.has(el)) {
    _busyMap.set(el, { counter: createOwnerCounter() });
  }
  return _busyMap.get(el);
}

/**
 * Mark `el` as busy on behalf of `owner`.
 * Ref-counted: aria-busy and data-loading set only while any owner is active.
 * Callers should release via clearBusy(el, owner) in their AbortSignal cleanup.
 *
 * @param {Element} el    - Target DOM element.
 * @param {string}  owner - Unique token (e.g. uid() result).
 */
export function setBusy(el, owner) {
  if (!el) return;
  const entry = _ensureBusyEntry(el);
  entry.counter.acquire(owner);
  el.setAttribute('aria-busy', 'true');
  el.setAttribute('data-loading', '');
}

/**
 * Release a busy claim on `el` held by `owner`.
 * Removes aria-busy and data-loading only when no other owners remain.
 *
 * @param {Element} el    - Target DOM element.
 * @param {string}  owner - Token passed to setBusy.
 */
export function clearBusy(el, owner) {
  if (!el) return;
  const entry = _busyMap.get(el);
  if (!entry) return;
  const wasLast = entry.counter.release(owner);
  if (wasLast) {
    el.removeAttribute('aria-busy');
    el.removeAttribute('data-loading');
  }
}
