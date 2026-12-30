/**
 * component--project-kit.js -- IronwoodProjectKit (I01)
 * Calculates live total and posts selected items in ONE /cart/add.js request.
 * Never re-POSTs on lost/ambiguous network responses.
 * @module component--project-kit
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { buildProjectKitPayload } from '@ironwood/core--commerce-logic';
import { dispatch, EVENTS } from '@ironwood/core--events';

export class IronwoodProjectKit extends BaseElement {
  init() {
    this._addUrl = this.getAttribute('data-add-url') || '/cart/add.js';
    this._currency = this.getAttribute('data-currency-code') || 'USD';
    this._msgEmpty = this.getAttribute('data-msg-empty') || 'Select at least one available item.';
    this._msgAdded = this.getAttribute('data-msg-added') || 'Items added to cart.';
    this._msgNetwork = this.getAttribute('data-msg-network') || 'Could not confirm add to cart. Check your cart before trying again.';
    this._msgError = this.getAttribute('data-msg-error') || 'Could not add selected items.';
    this._totalEl = this.qs('[data-kit-total]');
    this._statusEl = this.qs('[data-kit-status]');
    this._submitBtn = this.qs('[data-kit-submit]');
    this._pending = false;

    this.on(this, 'change', (e) => {
      if (e.target.matches('[data-kit-check], [data-kit-variant], [data-kit-qty]')) {
        this._updateTotal();
      }
    });
    this.on(this, 'input', (e) => {
      if (e.target.matches('[data-kit-qty]')) this._updateTotal();
    });
    if (this._submitBtn) {
      this.on(this._submitBtn, 'click', () => this._submit());
    }

    this._updateTotal();
  }

  _collectRows() {
    return this.qsa('[data-kit-row]').map((row) => {
      const check = row.querySelector('[data-kit-check]');
      const qtyEl = row.querySelector('[data-kit-qty]');
      const varEl = row.querySelector('[data-kit-variant]');
      if (!check || !varEl) return { checked: false, available: false, id: '', quantity: 0, priceCents: 0 };

      let id = varEl.value;
      let available = false;
      let priceCents = 0;

      if (varEl.tagName === 'SELECT') {
        const opt = varEl.options[varEl.selectedIndex];
        available = Boolean(opt && opt.getAttribute('data-available') === 'true');
        priceCents = opt ? Number(opt.getAttribute('data-price-cents') || '0') : 0;
      } else {
        available = varEl.getAttribute('data-available') === 'true';
        priceCents = Number(varEl.getAttribute('data-price-cents') || '0');
      }

      return {
        checked: Boolean(check.checked),
        available,
        id,
        quantity: qtyEl ? qtyEl.value : 1,
        priceCents,
      };
    });
  }

  _formatMoney(cents) {
    try {
      return new Intl.NumberFormat(document.documentElement.lang || undefined, {
        style: 'currency',
        currency: this._currency,
      }).format(cents / 100);
    } catch {
      return (cents / 100).toFixed(2);
    }
  }

  _updateTotal() {
    const { totalCents } = buildProjectKitPayload(this._collectRows());
    if (this._totalEl) {
      this._totalEl.textContent = this._formatMoney(totalCents);
    }
  }

  _setStatus(message, isError = false) {
    if (!this._statusEl) return;
    this._statusEl.hidden = !message;
    this._statusEl.setAttribute('role', isError ? 'alert' : 'status');
    this._statusEl.textContent = message || '';
  }

  async _submit() {
    if (this._pending) return;
    const { items } = buildProjectKitPayload(this._collectRows());
    if (items.length === 0) {
      this._setStatus(this._msgEmpty, true);
      return;
    }

    this._pending = true;
    if (this._submitBtn) this._submitBtn.disabled = true;
    this._setStatus('');

    try {
      const response = await fetch(this._addUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ items }),
      });

      if (response.status === 422) {
        let msg = this._msgError;
        try {
          const data = await response.json();
          if (data && typeof data.description === 'string' && data.description.trim()) {
            msg = data.description.trim();
          }
        } catch {
          // keep generic message
        }
        this._setStatus(msg, true);
        return;
      }

      if (!response.ok) {
        this._setStatus(this._msgError, true);
        return;
      }

      this._setStatus(this._msgAdded, false);
      dispatch(EVENTS.CART_UPDATED, { source: 'project-kit' });
    } catch {
      // Lost response: never re-POST automatically.
      this._setStatus(this._msgNetwork, true);
    } finally {
      this._pending = false;
      if (this._submitBtn) this._submitBtn.disabled = false;
    }
  }
}

registerElement('ironwood-project-kit', IronwoodProjectKit);
