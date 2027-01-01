/**
 * component--before-after.js -- IronwoodBeforeAfter (N01)
 * Uses a native <input type="range"> for keyboard, touch, and screen readers.
 * Updates --ba-pos CSS custom property cleanly with lifecycle cleanup.
 * @module component--before-after
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';

export class IronwoodBeforeAfter extends BaseElement {
  init() {
    this._range = this.qs('[data-ba-range]');
    if (!this._range) return;
    const initial = this.getAttribute('data-ba-start');
    if (initial !== null && !this._range.value) this._range.value = initial;
    this._sync();
    this.on(this._range, 'input', () => this._sync());
    this.on(this._range, 'change', () => this._sync());
  }

  _sync() {
    const raw = Number(this._range.value);
    const pct = Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : 50;
    this.style.setProperty('--ba-pos', `${pct}%`);
  }
}

registerElement('ironwood-before-after', IronwoodBeforeAfter);
