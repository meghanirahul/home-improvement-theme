/**
 * core--base-element.js — BaseElement: shared lifecycle base for all Ironwood
 * Web Components.
 *
 * Requirements: JS-006 (Web Component lifecycle), JS-007 (AbortController pattern),
 *               JS-008 (safe element helpers).
 *
 * @module core--base-element
 */

/**
 * BaseElement
 * -----------
 * Extends HTMLElement with:
 *  - AbortController lifecycle (created on connect, aborted on disconnect)
 *  - Idempotent init() guard (this._initialised)
 *  - Null-safe DOM helpers: qs(), qsa(), on()
 *
 * Usage:
 *   class IronwoodDrawer extends BaseElement {
 *     init() { ... }
 *   }
 *   registerElement('ironwood-drawer', IronwoodDrawer);
 */
export class BaseElement extends HTMLElement {
  /**
   * Called by the browser when the element is inserted into the DOM.
   * Creates a fresh AbortController and calls init() once per connection.
   * Aborts any existing AC first so signal-bound listeners from a previous
   * connection (e.g. from reinitSectionComponents) are removed before new
   * ones are registered. Without this abort, each reconnect leaks a full
   * set of document listeners onto the old signal (compare() totalDelta leak).
   */
  connectedCallback() {
    this._ac?.abort(); // abort previous signal before creating a fresh one
    this._ac = new AbortController();
    if (!this._initialised) {
      this._initialised = true;
      try {
        this.init();
      } catch (err) {
        // Surface init errors without crashing the page (5.6 — E6 fix).
        this.dataset.initFailed = '';
        console.error(`[${this.tagName.toLowerCase()}] init() threw:`, err);
      }
    }
  }

  /**
   * Called by the browser when the element is removed from the DOM.
   * Aborts any listeners registered via this.on() and resets init guard.
   */
  disconnectedCallback() {
    this._ac?.abort();
    this._initialised = false;
  }

  /**
   * AbortSignal tied to this element's current DOM connection.
   * Pass to addEventListener options to auto-remove listeners on disconnect.
   *
   * @returns {AbortSignal|undefined}
   */
  get signal() {
    return this._ac?.signal;
  }

  /**
   * Lifecycle hook — override in subclass to set up the component.
   * Called once per connectedCallback cycle (after init guard).
   */
  init() {
    // No-op — override in subclass.
  }

  /**
   * Null-safe querySelector scoped to this element (or a provided root).
   *
   * @param {string}        selector - CSS selector.
   * @param {Element|Document} [root=this] - Search root.
   * @returns {Element|null}
   */
  qs(selector, root = this) {
    return root ? root.querySelector(selector) : null;
  }

  /**
   * querySelectorAll scoped to this element (or a provided root).
   * Always returns a plain Array (never a NodeList).
   *
   * @param {string}        selector - CSS selector.
   * @param {Element|Document} [root=this] - Search root.
   * @returns {Element[]}
   */
  qsa(selector, root = this) {
    return root ? Array.from(root.querySelectorAll(selector)) : [];
  }

  /**
   * Adds an event listener that is automatically removed when the element
   * disconnects from the DOM (via AbortController signal).
   *
   * @param {EventTarget}  el      - Event target.
   * @param {string}       event   - Event name.
   * @param {Function}     handler - Listener function.
   * @param {Object}       [options={}] - Additional addEventListener options.
   */
  on(el, event, handler, options = {}) {
    el?.addEventListener(event, handler, { signal: this.signal, ...options });
  }
}

/**
 * Safely registers a custom element, guarding against duplicate definitions.
 * Always use this instead of customElements.define() directly.
 *
 * @param {string} tag   - Custom element tag name (e.g. 'ironwood-drawer').
 * @param {typeof HTMLElement} cls - Class to register.
 */
export function registerElement(tag, cls) {
  if (!customElements.get(tag)) {
    customElements.define(tag, cls);
  }
}
