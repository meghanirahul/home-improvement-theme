/**
 * component--quick-order-list.js -- IronwoodQuickOrderList (N02)
 * Calculates live total across variant rows and adds all selected rows in ONE
 * /cart/add.js request (never re-POSTs on uncertain network errors).
 * Native <form action="/cart/add" method="post"> handles no-JS submission.
 * @module component--quick-order-list
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { dispatch, EVENTS } from '@ironwood/core--events';

export class IronwoodQuickOrderList extends BaseElement {
  init() {
    this._form = this.qs('[data-qo-form]');
    this._addUrl = this.getAttribute('data-add-url') || '/cart/add.js';
    this._currency = this.getAttribute('data-currency-code') || 'USD';
    this._msgEmpty = this.getAttribute('data-msg-empty') || 'Enter a quantity for at least one item.';
    this._msgAdded = this.getAttribute('data-msg-added') || 'Selected items were added to your cart.';
    this._msgNetwork = this.getAttribute('data-msg-network') || 'Could not confirm add to cart. Check your cart before submitting again.';
    this._msgError = this.getAttribute('data-msg-error') || 'Could not add selected items.';
    this._totalEl = this.qs('[data-qo-total]');
    this._statusEl = this.qs('[data-qo-status]');
    this._submitBtn = this.qs('[data-qo-submit]');
    this._pending = false;

    this.on(this, 'input', (e) => {
      if (e.target.matches('[data-qo-qty]')) this._updateTotal();
    });
    this.on(this, 'change', (e) => {
      if (e.target.matches('[data-qo-qty]')) this._updateTotal();
    });
    if (this._form) {
      this.on(this._form, 'submit', (e) => {
        e.preventDefault();
        this._submit();
      });
    }
    this._updateTotal();
  }

  _collectItems() {
    const items = [];
    let totalCents = 0;
    for (const input of this.qsa('[data-qo-qty]')) {
      if (input.disabled) continue;
      let qty = Math.floor(Number(input.value || 0));
      if (!Number.isFinite(qty) || qty <= 0) continue;
      const step = Math.max(1, Number(input.getAttribute('data-qo-step') || 1));
      const max = Number(input.getAttribute('data-qo-max') || 0);
      if (step > 1 && qty % step !== 0) qty = Math.ceil(qty / step) * step;
      if (max > 0 && qty > max) qty = max;
      const id = Number(input.getAttribute('data-qo-variant-id') || 0);
      const priceCents = Number(input.getAttribute('data-qo-price-cents') || 0);
      if (!id) continue;
      items.push({ id, quantity: qty });
      totalCents += priceCents * qty;
    }
    return { items, totalCents };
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
    const { totalCents } = this._collectItems();
    if (this._totalEl) this._totalEl.textContent = this._formatMoney(totalCents);
  }

  _setStatus(message, isError = false) {
    if (!this._statusEl) return;
    this._statusEl.hidden = !message;
    this._statusEl.setAttribute('role', isError ? 'alert' : 'status');
    this._statusEl.textContent = message;
  }

  async _submit() {
    if (this._pending) return;
    const { items } = this._collectItems();
    if (items.length === 0) {
      this._setStatus(this._msgEmpty, true);
      return;
    }
    this._pending = true;
    if (this._submitBtn) this._submitBtn.disabled = true;
    this._setStatus('');
    try {
      const resp = await fetch(this._addUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!resp.ok) {
        let msg = this._msgError;
        try {
          const data = await resp.json();
          if (data?.description) msg = data.description;
          else if (data?.message) msg = data.message;
        } catch {
          // keep generic message
        }
        this._setStatus(msg, true);
        return;
      }
      this._setStatus(this._msgAdded, false);
      dispatch(this, EVENTS.CART_UPDATED, { source: 'quick-order-list' });
    } catch {
      // Never re-POST on uncertain network response
      this._setStatus(this._msgNetwork, true);
    } finally {
      this._pending = false;
      if (this._submitBtn) this._submitBtn.disabled = false;
    }
  }
}

registerElement('ironwood-quick-order-list', IronwoodQuickOrderList);
