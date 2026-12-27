/**
 * component--localization-form.js — IronwoodLocalization
 *
 * Progressive-enhancement controller for one-step country/language disclosure
 * menus rendered by snippets/localization-form.liquid.
 * Without JS: native <details>/<summary> opens and submit buttons post directly.
 * With JS:
 *   - Opening closes other open ironwood-localization disclosures and focuses
 *     the current option (aria-current="true"), else the first option.
 *   - Escape closes and returns focus to the summary.
 *   - pointerdown outside closes without stealing focus.
 *   - ArrowDown/ArrowUp/Home/End move focus among option buttons via
 *     nextOptionIndex() in core--ui-logic.js.
 *   - On submit: sets aria-busy="true" on the form, blocks duplicate submits,
 *     and disables option buttons on the next task so the clicked submitter's
 *     name/value is always included in the POST entry list.
 *   - Auto-cleanup via BaseElement AbortController on disconnect.
 *
 * @module component--localization-form
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { nextOptionIndex } from '@ironwood/core--ui-logic';

export class IronwoodLocalization extends BaseElement {
  init() {
    this._details = this.qs('details');
    this._summary = this.qs('summary');
    this._form = this.closest('form');
    this._options = this.qsa('[data-localization-option]');
    this._disableTimer = null;

    if (!this._details || !this._summary) return;

    // Read contract attributes so placement/context stay explicitly normalized.
    this._placement = this.dataset.placement === 'top' ? 'top' : 'bottom';
    this._context = this.dataset.context === 'dark' ? 'dark' : 'light';
    this.dataset.localizationUpgraded = '';

    // Opening closes sibling disclosures and focuses current (or first) option.
    this.on(this._details, 'toggle', () => {
      if (!this._details.open) return;

      document.querySelectorAll('ironwood-localization details[open]').forEach((other) => {
        if (other !== this._details) other.open = false;
      });

      const current = this._options.find((btn) => btn.getAttribute('aria-current') === 'true');
      const target = current || this._options[0];
      if (target && !target.disabled && target.isConnected) {
        target.focus();
      }
    });

    // Escape closes and returns focus to summary.
    this.on(this, 'keydown', (e) => {
      if (e.key === 'Escape' && this._details.open) {
        e.preventDefault();
        this._details.open = false;
        if (this._summary.isConnected) this._summary.focus();
        return;
      }

      if (!this._details.open || this._options.length === 0) return;
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;

      const activeIdx = this._options.indexOf(document.activeElement);
      const startIdx = activeIdx >= 0 ? activeIdx : 0;
      const nextIdx = nextOptionIndex(this._options.length, startIdx, e.key);
      if (nextIdx >= 0 && nextIdx < this._options.length) {
        e.preventDefault();
        this._options[nextIdx].focus();
      }
    });

    // Pointerdown outside closes without stealing focus.
    this.on(document, 'pointerdown', (e) => {
      if (!this._details.open) return;
      if (this.contains(e.target)) return;
      this._details.open = false;
    });

    // Form submit: prevent double submit and disable options after entry list is built.
    if (this._form) {
      this.on(this._form, 'submit', (e) => {
        if (this._form.getAttribute('aria-busy') === 'true') {
          e.preventDefault();
          return;
        }
        this._form.setAttribute('aria-busy', 'true');
        const submitter = e.submitter || null;
        this._options.forEach((btn) => {
          if (btn !== submitter) btn.disabled = true;
        });
        if (submitter) {
          this._disableTimer = window.setTimeout(() => {
            this._disableTimer = null;
            this._options.forEach((btn) => {
              btn.disabled = true;
            });
          }, 0);
        }
      });
    }
  }

  disconnectedCallback() {
    if (this._disableTimer !== null) {
      window.clearTimeout(this._disableTimer);
      this._disableTimer = null;
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-localization', IronwoodLocalization);
