/**
 * component--project-guide.js -- IronwoodProjectGuide (P01)
 *
 * Progressive enhancement over native <form action="/cart/add" method="post">:
 *   - Updates live total when checkboxes, variants, or quantities change.
 *   - Coverage calculator fills quantities for rows with data-uses-coverage="true".
 *   - Submits selected available items in ONE /cart/add.js request (no re-POST).
 *   - Clamps quantities to real Shopify partial-stock limits when provided.
 *
 * @module component--project-guide
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';
import {
  buildProjectKitPayload,
  calculateCoverageUnits,
} from '@ironwood/core--commerce-logic';
import { dispatch, EVENTS } from '@ironwood/core--events';

export class IronwoodProjectGuide extends BaseElement {
  init() {
    this._form = this.qs('[data-guide-form]');
    this._addUrl = this.getAttribute('data-add-url') || '/cart/add.js';
    this._currency = this.getAttribute('data-currency-code') || 'USD';
    this._msgEmpty = this.getAttribute('data-msg-empty') || 'Select at least one available item.';
    this._msgAdded = this.getAttribute('data-msg-added') || 'Selected items were added to your cart.';
    this._msgNetwork = this.getAttribute('data-msg-network') || 'Could not confirm add to cart. Check your cart before trying again.';
    this._msgError = this.getAttribute('data-msg-error') || 'Could not add selected items.';
    this._msgCalcFilled = this.getAttribute('data-msg-calc-filled') || '';
    this._totalEl = this.qs('[data-guide-total]');
    this._statusEl = this.qs('[data-guide-status]');
    this._submitBtn = this.qs('[data-guide-submit]');
    this._calcBtn = this.qs('[data-guide-calc-apply]');
    this._calcStatusEl = this.qs('[data-guide-calc-status]');
    this._pending = false;

    this.on(this, 'change', (e) => {
      if (e.target.matches('[data-guide-variant]')) {
        this._syncVariantRow(e.target);
        this._updateTotal();
      } else if (e.target.matches('[data-guide-check], [data-guide-qty]')) {
        this._updateTotal();
      }
    });

    this.on(this, 'input', (e) => {
      if (e.target.matches('[data-guide-qty]')) this._updateTotal();
    });

    if (this._calcBtn) {
      this.on(this._calcBtn, 'click', () => this._applyCalculator());
    }

    if (this._form) {
      this.on(this._form, 'submit', (e) => {
        e.preventDefault();
        this._submit();
      });
    }

    this.on(document, 'shopify:block:select', (e) => {
      const target = e.target?.closest?.('.project-guide__step, [data-guide-row]');
      if (target && this.contains(target)) {
        target.scrollIntoView?.({ block: 'nearest' });
      }
    });

    this._updateTotal();
  }

  _syncVariantRow(selectEl) {
    const row = selectEl.closest('[data-guide-row]');
    if (!row) return;
    const opt = selectEl.options[selectEl.selectedIndex];
    const available = Boolean(opt && opt.getAttribute('data-available') === 'true');
    const maxQty = opt ? Number(opt.getAttribute('data-max-qty') || '0') : 0;
    const check = row.querySelector('[data-guide-check]');
    const qtyEl = row.querySelector('[data-guide-qty]');
    const stockEl = row.querySelector('[data-guide-stock]');

    if (check) {
      check.disabled = !available;
      if (!available) check.checked = false;
    }
    if (qtyEl) {
      if (maxQty > 0) {
        qtyEl.max = String(maxQty);
        if (Number(qtyEl.value) > maxQty) qtyEl.value = String(maxQty);
      } else {
        qtyEl.removeAttribute('max');
      }
      qtyEl.disabled = !available;
    }
    if (stockEl) {
      const note = opt?.getAttribute('data-stock-note') || '';
      stockEl.textContent = note;
      stockEl.hidden = !note;
    }
  }

  _collectRows() {
    return this.qsa('[data-guide-row]').map((row) => {
      const check = row.querySelector('[data-guide-check]');
      const qtyEl = row.querySelector('[data-guide-qty]');
      const varEl = row.querySelector('[data-guide-variant]');
      if (!check || !varEl) {
        return { checked: false, available: false, id: '', quantity: 0, priceCents: 0 };
      }

      let available = false;
      let priceCents = 0;
      let maxQty = 0;

      if (varEl.tagName === 'SELECT') {
        const opt = varEl.options[varEl.selectedIndex];
        available = Boolean(opt && opt.getAttribute('data-available') === 'true');
        priceCents = opt ? Number(opt.getAttribute('data-price-cents') || '0') : 0;
        maxQty = opt ? Number(opt.getAttribute('data-max-qty') || '0') : 0;
      } else {
        available = varEl.getAttribute('data-available') === 'true';
        priceCents = Number(varEl.getAttribute('data-price-cents') || '0');
        maxQty = Number(varEl.getAttribute('data-max-qty') || '0');
      }

      let quantity = qtyEl ? Number(qtyEl.value || 1) : 1;
      if (!Number.isFinite(quantity) || quantity < 1) quantity = 1;
      if (maxQty > 0 && quantity > maxQty) quantity = maxQty;

      return {
        checked: Boolean(check.checked),
        available,
        id: varEl.value,
        quantity,
        priceCents,
      };
    });
  }

  _applyCalculator() {
    const areaEl = this.qs('[data-guide-calc-area]');
    const unitEl = this.qs('[data-guide-calc-unit]');
    const wasteEl = this.qs('[data-guide-calc-waste]');
    const area = Number(areaEl?.value || 0);
    const areaUnit = unitEl?.value === 'ft2' ? 'ft2' : 'm2';
    const wastePercent = Number(wasteEl?.value || 0);

    let updated = 0;
    for (const row of this.qsa('[data-guide-row][data-uses-coverage="true"]')) {
      const coveragePerUnit = Number(row.getAttribute('data-coverage-per-unit') || 0);
      const units = calculateCoverageUnits({
        area,
        areaUnit,
        coveragePerUnit,
        coverageUnit: 'm2',
        wastePercent,
      });
      const qtyEl = row.querySelector('[data-guide-qty]');
      if (!units || !qtyEl || qtyEl.disabled) continue;
      const maxAttr = Number(qtyEl.max || 0);
      const finalQty = maxAttr > 0 ? Math.min(units, maxAttr) : units;
      qtyEl.value = String(Math.max(1, finalQty));
      updated += 1;
    }

    if (this._calcStatusEl) {
      this._calcStatusEl.hidden = updated === 0;
      this._calcStatusEl.textContent =
        updated > 0 ? this._msgCalcFilled.replace('__COUNT__', String(updated)) : '';
    }
    this._updateTotal();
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
    this._statusEl.textContent = message;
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
      dispatch(this, EVENTS.CART_UPDATED, { source: 'project-guide' });
    } catch {
      // Never re-POST on uncertain network outcome
      this._setStatus(this._msgNetwork, true);
    } finally {
      this._pending = false;
      if (this._submitBtn) this._submitBtn.disabled = false;
    }
  }
}

registerElement('ironwood-project-guide', IronwoodProjectGuide);
