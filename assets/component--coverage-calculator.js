/**
 * component--coverage-calculator.js -- IronwoodCoverageCalculator (I03)
 * Computes units needed (rounded up) with waste % and m2/ft2 conversion,
 * and fills the associated product form quantity input.
 * @module component--coverage-calculator
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { calculateCoverageUnits } from '@ironwood/core--commerce-logic';

export class IronwoodCoverageCalculator extends BaseElement {
  init() {
    this._coveragePerUnit = Number(this.getAttribute('data-coverage-per-unit') || '0');
    this._coverageUnit = this.getAttribute('data-coverage-unit') === 'ft2' ? 'ft2' : 'm2';
    this._formId = this.getAttribute('data-form-id') || '';
    this._areaEl = this.qs('[data-coverage-area]');
    this._unitEl = this.qs('[data-coverage-unit-select]');
    this._wasteEl = this.qs('[data-coverage-waste]');
    this._resultEl = this.qs('[data-coverage-result]');
    this._applyBtn = this.qs('[data-coverage-apply]');
    this._tplOne = this.getAttribute('data-label-one') || '__COUNT__ unit needed';
    this._tplOther = this.getAttribute('data-label-other') || '__COUNT__ units needed';
    this._lastUnits = 0;

    if (!this._coveragePerUnit || this._coveragePerUnit <= 0) return;

    this.on(this, 'input', () => this._update());
    this.on(this, 'change', () => this._update());
    if (this._applyBtn) {
      this.on(this._applyBtn, 'click', () => this._applyQuantity());
    }
    this._update();
  }

  _update() {
    const units = calculateCoverageUnits({
      area: this._areaEl ? this._areaEl.value : 0,
      areaUnit: this._unitEl ? this._unitEl.value : this._coverageUnit,
      coveragePerUnit: this._coveragePerUnit,
      coverageUnit: this._coverageUnit,
      wastePercent: this._wasteEl ? this._wasteEl.value : 0,
    });
    this._lastUnits = units;
    if (this._resultEl) {
      if (units <= 0) {
        this._resultEl.textContent = '';
      } else {
        const tpl = units === 1 ? this._tplOne : this._tplOther;
        this._resultEl.textContent = tpl.replace('__COUNT__', String(units));
      }
    }
    if (this._applyBtn) {
      this._applyBtn.disabled = units <= 0;
    }
  }

  _applyQuantity() {
    if (this._lastUnits <= 0) return;
    const form = this._formId ? document.getElementById(this._formId) : null;
    const qtyInput =
      (form && form.querySelector('input[name="quantity"]')) ||
      document.querySelector('input[name="quantity"]');
    if (!qtyInput) return;
    qtyInput.value = String(this._lastUnits);
    qtyInput.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

registerElement('ironwood-coverage-calculator', IronwoodCoverageCalculator);
