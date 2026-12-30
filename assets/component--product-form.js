/**
 * component--product-form.js -- IronwoodProductForm
 *
 * Progressive-enhancement wrapper around a product <form>.
 * When <ironwood-cart-drawer> is present:
 *   - Intercepts native form submit (never dynamic checkout buttons).
 *   - Submits new FormData(form) through core--cart.add() with drawer section ID.
 *   - Disables submit button and sets aria-busy while pending.
 *   - Opens the cart drawer on success only.
 *   - Shows server error message inline with role="alert" on failure.
 * When no drawer is present (or JS is disabled): allows native POST.
 *
 * Attributes:
 *   data-cart-url        -- Locale-aware routes.cart_url.
 *   data-cart-add-url    -- Locale-aware routes.cart_add_url.
 *   data-cart-change-url -- Locale-aware routes.cart_change_url.
 *   data-cart-update-url -- Locale-aware routes.cart_update_url.
 *   data-label-error     -- Fallback customer-safe error text.
 *
 * @module component--product-form
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { createCart } from '@ironwood/core--cart';
import { clearBusy, setBusy } from '@ironwood/core--utils';

const BUSY_OWNER = 'product-form';

export class IronwoodProductForm extends BaseElement {
  init() {
    this._form = this.qs('form');
    if (!this._form) return;

    this._pending = false;
    this._routes = {
      cart_url: this.getAttribute('data-cart-url') || '',
      cart_add_url: this.getAttribute('data-cart-add-url') || '',
      cart_change_url: this.getAttribute('data-cart-change-url') || '',
      cart_update_url: this.getAttribute('data-cart-update-url') || '',
    };
    this._fallbackError = this.getAttribute('data-label-error') || '';
    this._unconfirmedError = this.getAttribute('data-label-unconfirmed') || '';

    if (this._routes.cart_add_url) {
      this._cart = createCart({ routes: this._routes });
    }

    this._initRecipientForm();
    this.on(this._form, 'submit', (e) => this._handleSubmit(e));
    this.on(this._form, 'change', (e) => {
      const toggle = e.target.closest('[data-recipient-toggle]');
      if (toggle && this._form.contains(toggle)) {
        this._syncRecipientFields(toggle);
      }
    });
  }

  _drawer() {
    return document.querySelector('ironwood-cart-drawer');
  }

  _submitButton() {
    return this._form.querySelector('button[type="submit"][name="add"], button[type="submit"]');
  }

  _errorEl() {
    return this.qs('[data-product-form-error]');
  }

  _setError(message) {
    const el = this._errorEl();
    if (!el) return;
    if (message) {
      el.textContent = message;
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  }

  _clearFieldErrors() {
    for (const el of this.qsa('[data-recipient-error]')) {
      el.textContent = '';
      el.hidden = true;
    }
    for (const input of this.qsa('[data-recipient-input]')) {
      input.removeAttribute('aria-invalid');
    }
  }

  _showRecipientErrorIfMatched(message) {
    if (!message) return;
    const emailInput = this._form.querySelector('[data-recipient-input="email"]');
    const emailErr = this._form.querySelector('[data-recipient-error="email"]');
    if (emailInput && emailErr && /email/i.test(message)) {
      emailInput.setAttribute('aria-invalid', 'true');
      emailErr.textContent = message;
      emailErr.hidden = false;
    }
    const sendOnInput = this._form.querySelector('[data-recipient-input="send_on"]');
    const sendOnErr = this._form.querySelector('[data-recipient-error="send_on"]');
    if (sendOnInput && sendOnErr && /send on|date/i.test(message)) {
      sendOnInput.setAttribute('aria-invalid', 'true');
      sendOnErr.textContent = message;
      sendOnErr.hidden = false;
    }
  }

  _initRecipientForm() {
    const toggle = this._form.querySelector('[data-recipient-toggle]');
    if (!toggle) {
      this._syncRecipientOffset();
      return;
    }

    const label = toggle.closest('label');
    if (label) label.hidden = false;
    toggle.disabled = false;

    const control = this._form.querySelector('[data-recipient-control]');
    if (control) control.disabled = true;

    const offset = this._form.querySelector('[data-recipient-offset]');
    if (offset) offset.disabled = false;

    this._syncRecipientFields(toggle);
  }

  _syncRecipientOffset() {
    const offset = this._form.querySelector('[data-recipient-offset]');
    if (offset) {
      offset.value = String(new Date().getTimezoneOffset());
    }
  }

  _syncRecipientFields(toggle) {
    const enabled = Boolean(toggle.checked);
    const fields = this._form.querySelector('[data-recipient-fields]');
    if (fields) fields.hidden = !enabled;
    for (const input of this._form.querySelectorAll('[data-recipient-input]')) {
      input.disabled = !enabled;
      if (input.getAttribute('data-recipient-input') === 'email') {
        input.required = enabled;
      }
    }
    this._syncRecipientOffset();
  }

  async _handleSubmit(e) {
    // Never intercept dynamic checkout buttons.
    const submitter = e.submitter || null;
    if (submitter && submitter.closest('.shopify-payment-button')) return;

    const btn = this._submitButton();
    const idInput = this._form.querySelector('input[name="id"]');
    const idValue = idInput ? String(idInput.value || '').trim() : '';
    if ((btn && btn.hasAttribute('data-pending')) || idValue === '') {
      e.preventDefault();
      return;
    }

    const drawer = this._drawer();
    if (!drawer || !this._cart) return;

    e.preventDefault();
    if (this._pending) return;

    this._pending = true;
    this._setError('');
    this._clearFieldErrors();
    this._syncRecipientOffset();

    if (btn) {
      btn.disabled = true;
      setBusy(btn, BUSY_OWNER);
    }

    const sectionId = drawer.getAttribute('data-section-id') || '';
    const sections = sectionId ? [sectionId] : [];
    const formData = new FormData(this._form);

    try {
      const res = await this._cart.add(formData, sections);
      if (!this.isConnected) return;

      if (res.ok) {
        const quickView = this.closest('ironwood-quick-view');
        const returnTarget = quickView && typeof quickView.closeForCart === 'function'
          ? quickView.closeForCart()
          : (btn || submitter || null);
        drawer.open(returnTarget);
      } else if (res.status === 'unknown') {
        this._setError(this._unconfirmedError || this._fallbackError);
      } else {
        const msg = res.error || this._fallbackError;
        this._setError(msg);
        this._showRecipientErrorIfMatched(msg);
      }
    } finally {
      this._pending = false;
      if (btn) {
        clearBusy(btn, BUSY_OWNER);
        if (btn.hasAttribute('data-pending')) {
          btn.setAttribute('aria-busy', 'true');
          btn.disabled = true;
        } else {
          btn.disabled = btn.hasAttribute('data-unavailable') || btn.hasAttribute('data-sold-out');
        }
      }
    }
  }
}

registerElement('ironwood-product-form', IronwoodProductForm);
