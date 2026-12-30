/**
 * component--selling-plans.js -- IronwoodSellingPlans
 *
 * Updates the section's [data-product-price] when the buyer chooses a selling
 * plan or "One-time purchase", and omits empty selling_plan from FormData on
 * submit. Survives variant changes when variant-picker swaps the inner
 * [data-selling-plans-slot] markup.
 *
 * @module component--selling-plans
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { resolveSellingPlanState } from '@ironwood/core--commerce-logic';
import { EVENTS } from '@ironwood/core--events';

export class IronwoodSellingPlans extends BaseElement {
  init() {
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._formId = this.getAttribute('data-form-id') || '';

    this.on(this, 'change', (e) => {
      const input = e.target.closest('input[type="radio"][data-selling-plan-input]');
      if (!input || !this.contains(input)) return;
      this._renderPriceFromInput(input);
    });

    const form = this._findForm();
    if (form) {
      this.on(form, 'formdata', (e) => {
        if (!e.formData) return;
        const checked = this.qs('input[type="radio"][data-selling-plan-input]:checked');
        if (!checked || !checked.value) {
          e.formData.delete('selling_plan');
        }
      });
    }

    this.on(document, EVENTS.VARIANT_CHANGED, (e) => {
      const detail = e && e.detail ? e.detail : null;
      if (this._sectionId && detail && detail.sectionId && detail.sectionId !== this._sectionId) {
        return;
      }
      this._syncActivePrice();
    });
  }

  _sectionRoot() {
    return (this._sectionId && document.getElementById(`${this._sectionId}-root`)) || this.closest('section');
  }

  _findForm() {
    if (this._formId) {
      const byId = document.getElementById(this._formId);
      if (byId) return byId;
    }
    return this.closest('form');
  }

  _syncActivePrice() {
    const inputs = this.qsa('input[type="radio"][data-selling-plan-input]');
    if (!inputs.length) return;

    const fieldset = this.qs('[data-requires-selling-plan]');
    const requiresSellingPlan = fieldset ? fieldset.getAttribute('data-requires-selling-plan') === 'true' : false;
    const allocations = inputs
      .filter((el) => el.value !== '')
      .map((el) => ({ id: el.value, el }));
    const checked = inputs.find((el) => el.checked) || null;
    const state = resolveSellingPlanState({
      requiresSellingPlan,
      allocations,
      selectedPlanId: checked ? checked.value : '',
    });

    if (!state.show) return;
    const target = state.activeAllocation
      ? state.activeAllocation.el
      : inputs.find((el) => el.value === '');
    if (target) {
      if (!target.checked) target.checked = true;
      this._renderPriceFromInput(target);
    }
  }

  _renderPriceFromInput(input) {
    const root = this._sectionRoot();
    const priceWrap = root ? root.querySelector('[data-product-price]') : null;
    if (!priceWrap) return;

    const formatted = input.getAttribute('data-price-formatted') || '';
    if (!formatted) return;

    const compare = input.getAttribute('data-compare-formatted') || '';
    const regularLabel = input.getAttribute('data-label-regular') || '';
    const saleLabel = input.getAttribute('data-label-sale') || '';
    const onSale = compare !== '';

    const container = document.createElement('div');
    container.className = onSale ? 'price price--on-sale' : 'price';

    if (onSale) {
      const saleSr = document.createElement('span');
      saleSr.className = 'visually-hidden';
      saleSr.textContent = saleLabel;
      container.appendChild(saleSr);

      const current = document.createElement('span');
      current.className = 'price__current';
      current.textContent = formatted;
      container.appendChild(current);

      const regSr = document.createElement('span');
      regSr.className = 'visually-hidden';
      regSr.textContent = regularLabel;
      container.appendChild(regSr);

      const compareEl = document.createElement('s');
      compareEl.className = 'price__compare';
      compareEl.textContent = compare;
      container.appendChild(compareEl);
    } else {
      const regSr = document.createElement('span');
      regSr.className = 'visually-hidden';
      regSr.textContent = regularLabel;
      container.appendChild(regSr);

      const current = document.createElement('span');
      current.className = 'price__current';
      current.textContent = formatted;
      container.appendChild(current);
    }

    priceWrap.replaceChildren(container);
  }
}

registerElement('ironwood-selling-plans', IronwoodSellingPlans);
