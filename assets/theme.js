/**
 * theme.js — Ironwood theme entry point (type="module").
 *
 * Loaded via `<script src="theme.js" type="module">` in layout/theme.liquid.
 * ES modules are deferred by spec; no explicit defer attribute needed.
 *
 * Requirements: JS-001 (entry-point bootstrap), JS-012 (safe init wrapper),
 *               JS-017 (locale bridge — reads window.themeI18n from #theme-i18n).
 *
 * @module theme
 */

import { initEditorBridge } from '@ironwood/core--editor';

// ─── Guard against double-init (e.g. HMR or accidental double-include) ───────
if (window.__ironwoodInitialised) {
  throw new Error('[Ironwood] theme.js already initialised — duplicate script tag?');
}
window.__ironwoodInitialised = true;

// ─── Locale bridge (JS-017) ───────────────────────────────────────────────────
// Reads translated strings injected by snippets/theme-i18n.liquid.
// Falls back to empty object so all JS remains functional even if the snippet
// is accidentally removed.
(function readI18n() {
  const el = document.getElementById('theme-i18n');
  try {
    window.themeI18n = el ? JSON.parse(el.textContent) : {};
  } catch (e) {
    console.error('[Ironwood] Failed to parse #theme-i18n JSON:', e.message);
    window.themeI18n = {};
  }
})();

// ─── safeInit (JS-012) ────────────────────────────────────────────────────────
/**
 * Wraps a module-init function in a try/catch.
 * Errors are logged to console.error for developer diagnostics only —
 * never surfaced to customers.
 *
 * @param {Function} fn   - Init function to call.
 * @param {string}   label - Human-readable module name for error messages.
 */
function safeInit(fn, label) {
  try {
    fn();
  } catch (e) {
    console.error(`[Ironwood] ${label} failed: ${e.message}`);
  }
}

// ─── Module bootstrap ─────────────────────────────────────────────────────────
safeInit(initEditorBridge, 'EditorBridge');

// ─── Scroll reveal (M01) ──────────────────────────────────────────────────────
function initScrollReveal() {
  if (document.documentElement.getAttribute('data-scroll-reveal') !== 'enabled') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof IntersectionObserver !== 'function') return;

  const sections = [...document.querySelectorAll('main .shopify-section')];
  const belowFold = sections.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.95);
  if (belowFold.length === 0) return;

  const reveal = (el) => {
    el.setAttribute('data-reveal', 'visible');
  };

  let observer;
  try {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05 }
    );
  } catch {
    return;
  }

  for (const el of belowFold) {
    el.setAttribute('data-reveal', 'pending');
    observer.observe(el);
  }

  // Safety fallback: never leave content hidden if observer stalls.
  setTimeout(() => {
    for (const el of belowFold) {
      if (el.getAttribute('data-reveal') === 'pending') reveal(el);
    }
    observer.disconnect();
  }, 2500);
}

safeInit(initScrollReveal, 'ScrollReveal');
