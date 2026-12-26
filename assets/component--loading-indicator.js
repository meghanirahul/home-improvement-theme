/**
 * component--loading-indicator.js — IronwoodLoadingIndicator
 *
 * Visual-only loading spinner with accessible role="status" label.
 * Never blocks input or purchase actions. Never traps focus.
 * Never removes content from the page.
 *
 * Markup contract (server-rendered, hidden by default):
 *   <loading-indicator delay="200">
 *     <!-- JS renders internals on first show() call -->
 *   </loading-indicator>
 *
 * Public API:
 *   el.show()   — display spinner after `delay` ms (avoids flash for fast operations)
 *   el.hide()   — hide immediately
 *
 * Attributes:
 *   delay  — ms before spinner appears (default: 200)
 *
 * Locale keys (window.themeI18n.loading.*): label
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016, QA-008.
 *
 * Batch: 2d
 *
 * @module component--loading-indicator
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';

/** Retrieve an i18n string. */
function t(key) {
  return (window.themeI18n && window.themeI18n.loading && window.themeI18n.loading[key]) || '';
}

export class IronwoodLoadingIndicator extends BaseElement {
  init() {
    this.dataset.loadingIndicatorUpgraded = '';
    this._delay    = parseInt(this.getAttribute('delay') ?? '200', 10) || 200;
    this._visible  = false;
    this._timerId  = null;
    this._built    = false;

    // Ensure hidden until show() is called
    if (!this.hasAttribute('hidden')) this.setAttribute('hidden', '');
  }

  _build() {
    if (this._built) return;
    this._built = true;

    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.className = 'loading-indicator__status visually-hidden';
    status.textContent = t('label') || 'Loading…';

    const spinner = document.createElement('span');
    spinner.setAttribute('aria-hidden', 'true');
    spinner.className = 'loading-indicator__spinner';

    this.appendChild(status);
    this.appendChild(spinner);
  }

  /**
   * Show the loading indicator after the configured delay.
   * Safe to call multiple times — idempotent.
   */
  show() {
    if (this._visible) return;
    this._clearTimer();
    this._timerId = setTimeout(() => {
      this._build();
      this.removeAttribute('hidden');
      this._visible = true;
    }, this._delay);
  }

  /**
   * Hide the loading indicator immediately and cancel any pending show.
   * Safe to call multiple times.
   */
  hide() {
    this._clearTimer();
    if (this._visible || !this.hasAttribute('hidden')) {
      this.setAttribute('hidden', '');
      this._visible = false;
    }
  }

  _clearTimer() {
    if (this._timerId !== null) {
      clearTimeout(this._timerId);
      this._timerId = null;
    }
  }

  disconnectedCallback() {
    this._clearTimer();
    super.disconnectedCallback();
  }
}

registerElement('loading-indicator', IronwoodLoadingIndicator);
