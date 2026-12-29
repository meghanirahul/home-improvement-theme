/**
 * component--quantity-selector.js — IronwoodQuantitySelector
 *
 * Progressive-enhancement quantity input with accessible stepper buttons.
 *
 * Markup contract:
 *   <quantity-selector>
 *     <button type="button" hidden data-quantity-action="decrease">−</button>
 *     <input type="number" min="1" max="10" step="1" value="1">
 *     <button type="button" hidden data-quantity-action="increase">+</button>
 *   </quantity-selector>
 *
 * No JS = native number input works as-is; buttons are hidden.
 * With JS = buttons unhidden; native spin-buttons hidden via CSS class.
 *
 * Attributes:
 *   (none — reads min/max/step/value from the wrapped <input>)
 *
 * Events dispatched on document:
 *   EVENTS.QUANTITY_CHANGED — { id, value, previous, min, max }  (only on real change)
 *
 * Locale keys used (via window.themeI18n.quantity.*):
 *   decrease, increase, value_updated, max_reached, min_reached
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016, QA-008.
 *
 * @module component--quantity-selector
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { dispatch, EVENTS } from '@ironwood/core--events';
import { clampQuantity, quantityEvents, stepQuantity } from '@ironwood/core--ui-logic';
import { announcePolitely } from '@ironwood/core--utils';

/** Retrieve a string from the theme i18n bridge with simple {{ key }} interpolation. */
function t(key, vars = {}) {
  const map = (window.themeI18n && window.themeI18n.quantity) || {};
  let str = map[key] || '';
  for (const [k, v] of Object.entries(vars)) {
    str = str.replace(new RegExp(`{{\\s*${k}\\s*}}`, 'g'), v);
  }
  return str;
}

export class IronwoodQuantitySelector extends BaseElement {
  init() {
    this._input = this.querySelector('input[type="number"]');
    if (!this._input) return;

    this._decreaseBtn = this.querySelector('[data-quantity-action="decrease"]');
    this._increaseBtn = this.querySelector('[data-quantity-action="increase"]');

    // Upgrade: unhide buttons, hide native spin buttons via CSS class
    if (this._decreaseBtn) this._decreaseBtn.hidden = false;
    if (this._increaseBtn) this._increaseBtn.hidden = false;
    this._input.classList.add('quantity-selector__input--upgraded');

    this._lastValid = this._readValue();
    this._programmatic = false;

    this._syncButtonStates();
    this._bindEvents();
  }

  _readMin()  { return parseFloat(this._input.min  ?? 1)  || 1; }
  _readMax()  { const v = this._input.max;  return (v !== '' && v != null) ? parseFloat(v) : Infinity; }
  _readStep() { return parseFloat(this._input.step ?? 1)  || 1; }

  _readValue() {
    return clampQuantity(this._input.value, {
      min:  this._readMin(),
      max:  this._readMax(),
      step: this._readStep(),
      fallback: this._readMin(),
    });
  }

  _syncButtonStates() {
    const val  = this._readValue();
    const min  = this._readMin();
    const max  = this._readMax();
    if (this._decreaseBtn) {
      const atMin = val <= min;
      this._decreaseBtn.setAttribute('aria-disabled', String(atMin));
    }
    if (this._increaseBtn) {
      const atMax = val >= max && max !== Infinity;
      this._increaseBtn.setAttribute('aria-disabled', String(atMax));
    }
  }

  _applyValue(newVal, announce = true, source = 'button') {
    const previous = this._lastValid;
    const min  = this._readMin();
    const max  = this._readMax();

    // Always sync the DOM so a user-typed value that clamps to \previous\ is visually corrected.
    this._programmatic = true;
    this._input.value = String(newVal);
    this._programmatic = false;

    if (newVal === previous) {
      // No real change - sync DOM (done above) and button states, skip events + announce.
      this._syncButtonStates();
      return;
    }

    this._lastValid = newVal;
    this._syncButtonStates();

    // Dispatch synthetic native events only for sources that need them (buttons).
    for (const evtName of quantityEvents(source)) {
      this._input.dispatchEvent(new Event(evtName, { bubbles: true }));
    }

    // Dispatch theme event (own event)
    dispatch(EVENTS.QUANTITY_CHANGED, {
      id:       this.id || null,
      value:    newVal,
      previous,
      min,
      max,
    });

    if (announce) {
      if (newVal >= max && max !== Infinity) {
        announcePolitely(t('max_reached', { max }));
      } else if (newVal <= min) {
        announcePolitely(t('min_reached', { min }));
      } else {
        announcePolitely(t('value_updated', { value: newVal }));
      }
    }
  }

  _bindEvents() {
    const { signal } = this;

    // Button clicks
    this.on(this, 'click', (e) => {
      const btn = e.target.closest('[data-quantity-action]');
      if (!btn || btn.getAttribute('aria-disabled') === 'true') return;
      const action = btn.dataset.quantityAction;
      const dir = action === 'increase' ? 1 : -1;
      const { value } = stepQuantity(this._lastValid, dir, {
        min:  this._readMin(),
        max:  this._readMax(),
        step: this._readStep(),
      });
      this._applyValue(value);
    });

    // Native change/blur: clamp and restore on empty
    this.on(this._input, 'change', (e) => {
      if (this._programmatic) return;
      const raw = this._input.value;
      if (raw === '' || raw === null) {
        // Restore last valid
        this._programmatic = true;
        this._input.value = this._lastValid;
        this._programmatic = false;
        this._syncButtonStates();
        return;
      }
      const clamped = clampQuantity(raw, {
        min:      this._readMin(),
        max:      this._readMax(),
        step:     this._readStep(),
        fallback: this._lastValid,
      });
      this._applyValue(clamped, true, 'native');
    });

    this.on(this._input, 'blur', (e) => {
      if (this._programmatic) return;
      const raw = this._input.value;
      if (raw === '' || raw === null) {
        this._programmatic = true;
        this._input.value = this._lastValid;
        this._programmatic = false;
        this._syncButtonStates();
      }
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // AbortController in BaseElement cleans up all listeners via signal
  }
}

registerElement('quantity-selector', IronwoodQuantitySelector);