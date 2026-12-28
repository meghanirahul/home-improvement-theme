/**
 * component--variant-picker.js -- IronwoodVariantPicker
 *
 * Fetches Section Rendering HTML for option_values on radio change, aborting
 * the previous GET and guarding with createSequence() so only the latest
 * response renders.
 *
 * Replaces price, picker, SKU/weight table, and notifies gallery via
 * EVENTS.VARIANT_CHANGED. Never replaces the buy-button container: updates
 * input[name="id"] and dispatches change so payment_button and payment_terms
 * follow, plus updates submit label/disabled and quantity min/max/step.
 *
 * For a different product_url (combined listings), replaces the entire section
 * root content and updates URL via replaceState.
 *
 * @module component--variant-picker
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import {
  buildSectionUrl,
  buildVariantUrl,
  createSequence,
  isSameProductUrl,
} from '@ironwood/core--commerce-logic';
import { dispatch, EVENTS } from '@ironwood/core--events';

export class IronwoodVariantPicker extends BaseElement {
  init() {
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._productUrl = this.getAttribute('data-product-url') || '';
    this._productId = this.getAttribute('data-product-id') || '';
    this._labels = {
      add: this.getAttribute('data-label-add') || '',
      soldOut: this.getAttribute('data-label-sold-out') || '',
      unavailable: this.getAttribute('data-label-unavailable') || '',
    };
    this._seq = createSequence();
    this._controller = null;

    if (!this._sectionId || !this._productUrl) return;

    this.on(this, 'change', (e) => {
      const input = e.target.closest('input[type="radio"][data-option-value-id]');
      if (!input || !this.contains(input)) return;
      this._handleOptionChange(input);
    });
  }

  _sectionRoot() {
    return document.getElementById(`${this._sectionId}-root`) || this.closest('section');
  }

  _selectedOptionValueIds() {
    const ids = [];
    for (const fieldset of this.qsa('fieldset')) {
      const checked = fieldset.querySelector('input[type="radio"][data-option-value-id]:checked');
      if (checked) {
        ids.push(checked.getAttribute('data-option-value-id'));
      }
    }
    return ids.filter(Boolean);
  }

  _updateBuyControls(state) {
    const root = this._sectionRoot();
    if (!root) return;

    const selectedId = state.getAttribute('data-selected-variant-id') || '';
    const available = state.getAttribute('data-variant-available') === 'true';
    const qtyMin = state.getAttribute('data-qty-min') || '1';
    const qtyMax = state.getAttribute('data-qty-max') || '';
    const qtyStep = state.getAttribute('data-qty-step') || '1';
    const mediaId = state.getAttribute('data-featured-media-id') || '';

    const form = root.querySelector('ironwood-product-form form') || root.querySelector('form[action*="/cart/add"]');
    if (form) {
      const idInput = form.querySelector('input[name="id"]');
      if (idInput) {
        idInput.value = selectedId;
        idInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const submitBtn = form.querySelector('button[type="submit"][name="add"], button[type="submit"]');
      if (submitBtn) {
        submitBtn.removeAttribute('data-unavailable');
        submitBtn.removeAttribute('data-sold-out');

        if (!selectedId) {
          submitBtn.disabled = true;
          submitBtn.setAttribute('data-unavailable', '');
          if (this._labels.unavailable) submitBtn.textContent = this._labels.unavailable;
        } else if (!available) {
          submitBtn.disabled = true;
          submitBtn.setAttribute('data-sold-out', '');
          if (this._labels.soldOut) submitBtn.textContent = this._labels.soldOut;
        } else {
          submitBtn.disabled = false;
          if (this._labels.add) submitBtn.textContent = this._labels.add;
        }
      }

      const qtyInput = root.querySelector(`[form="${form.id}"][name="quantity"]`) ||
        form.querySelector('input[name="quantity"]');
      if (qtyInput) {
        qtyInput.min = qtyMin;
        qtyInput.step = qtyStep;
        if (qtyMax) {
          qtyInput.max = qtyMax;
        } else {
          qtyInput.removeAttribute('max');
        }
      }
    }

    const priceWrap = root.querySelector('[data-product-price]');
    if (priceWrap) {
      priceWrap.hidden = !selectedId;
    }

    dispatch(EVENTS.VARIANT_CHANGED, {
      variantId: selectedId || null,
      productId: this._productId || null,
      available: Boolean(selectedId) && available,
      featuredMediaId: mediaId || null,
    });
  }

  _restoreFocus(optionPos, optionValueId) {
    let target = null;
    if (optionValueId) {
      target = this.querySelector(
        `input[type="radio"][data-option-value-id="${CSS.escape(optionValueId)}"]`
      );
    }
    if (!target && optionPos) {
      target = this.querySelector(
        `input[type="radio"][data-option-position="${CSS.escape(optionPos)}"]:checked`
      );
    }
    if (target) {
      target.focus({ preventScroll: true });
    }
  }

  async _handleOptionChange(changedInput) {
    const optionValueIds = this._selectedOptionValueIds();
    const targetUrl = changedInput.getAttribute('data-product-url') || this._productUrl;
    const optionPos = changedInput.getAttribute('data-option-position') || '';
    const optionValueId = changedInput.getAttribute('data-option-value-id') || '';
    const sameProduct = isSameProductUrl(this._productUrl, targetUrl);
    const requestUrl = buildSectionUrl(targetUrl, this._sectionId, optionValueIds);
    if (!requestUrl) return;

    if (this._controller) {
      this._controller.abort();
    }
    const controller = new AbortController();
    this._controller = controller;
    const token = this._seq.next();

    let html = '';
    try {
      const response = await fetch(requestUrl, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!response.ok) return;
      html = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      return;
    }

    if (!this.isConnected || !this._seq.isCurrent(token)) return;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const root = this._sectionRoot();
    if (!root) return;

    if (!sameProduct) {
      const nextRoot = doc.getElementById(`${this._sectionId}-root`);
      if (!nextRoot) return;
      root.innerHTML = nextRoot.innerHTML;
      const nextUrl = buildVariantUrl(targetUrl, null) || targetUrl;
      window.history.replaceState({}, '', nextUrl);
      const nextPicker = root.querySelector('ironwood-variant-picker');
      if (nextPicker) {
        const nextFocus = nextPicker.querySelector(
          `input[type="radio"][data-option-position="${CSS.escape(optionPos)}"]:checked`
        );
        if (nextFocus) nextFocus.focus({ preventScroll: true });
      }
      return;
    }

    const nextPickerInner = doc.querySelector('[data-variant-picker]');
    const currentPickerInner = this.qs('[data-variant-picker]');
    if (nextPickerInner && currentPickerInner) {
      currentPickerInner.innerHTML = nextPickerInner.innerHTML;
    }

    const nextPrice = doc.querySelector('[data-product-price]');
    const currentPrice = root.querySelector('[data-product-price]');
    if (nextPrice && currentPrice) {
      currentPrice.innerHTML = nextPrice.innerHTML;
    }

    const nextSpecs = doc.querySelector('[data-product-sku-weight]');
    const currentSpecs = root.querySelector('[data-product-sku-weight]');
    if (nextSpecs && currentSpecs) {
      currentSpecs.innerHTML = nextSpecs.innerHTML;
    }

    const nextState = doc.querySelector('[data-variant-state]');
    if (nextState) {
      const currentState = root.querySelector('[data-variant-state]');
      if (currentState) {
        currentState.replaceWith(nextState.cloneNode(true));
      }
      this._updateBuyControls(nextState);
      const selectedId = nextState.getAttribute('data-selected-variant-id') || '';
      const nextBrowserUrl = buildVariantUrl(window.location.href, selectedId || null);
      if (nextBrowserUrl) {
        window.history.replaceState({}, '', nextBrowserUrl);
      }
    }

    this._restoreFocus(optionPos, optionValueId);
  }

  disconnectedCallback() {
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-variant-picker', IronwoodVariantPicker);
