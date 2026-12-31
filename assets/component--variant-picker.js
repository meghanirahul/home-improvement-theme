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
  buyState,
  clampCartQty,
  createSequence,
  isSameProductUrl,
  shouldUpdateUrl,
} from '@ironwood/core--commerce-logic';
import { dispatch, EVENTS } from '@ironwood/core--events';

export class IronwoodVariantPicker extends BaseElement {
  init() {
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._productUrl = this.getAttribute('data-product-url') || '';
    this._productId = this.getAttribute('data-product-id') || '';
    this._updateUrl = shouldUpdateUrl(this.getAttribute('data-update-url'));
    this._labels = {
      add: this.getAttribute('data-label-add') || '',
      soldOut: this.getAttribute('data-label-sold-out') || '',
      unavailable: this.getAttribute('data-label-unavailable') || '',
      error: this.getAttribute('data-label-error') || '',
    };
    this._seq = createSequence();
    this._controller = null;
    this._committed = this._captureCommitted();

    if (!this._sectionId || !this._productUrl) return;

    this.on(this, 'change', (e) => {
      const input = e.target.closest('input[type="radio"][data-option-value-id]');
      if (input && this.contains(input)) {
        this._handleOptionChange(input);
        return;
      }
      const select = e.target.closest('select[data-option-value-select]');
      if (select && this.contains(select)) {
        const opt = select.selectedOptions && select.selectedOptions[0];
        if (!opt) return;
        this._handleOptionChange({
          getAttribute: (name) => {
            if (name === 'data-option-position') return select.getAttribute('data-option-position');
            if (name === 'data-option-value-id') return opt.getAttribute('data-option-value-id') || opt.value;
            if (name === 'data-product-url') return opt.getAttribute('data-product-url');
            return null;
          },
        });
      }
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
        continue;
      }
      const select = fieldset.querySelector('select[data-option-value-select]');
      if (select && select.value) {
        ids.push(select.value);
      }
    }
    return ids.filter(Boolean);
  }

  _findForm(root) {
    if (!root) return null;
    return root.querySelector('ironwood-product-form form') || root.querySelector('form[action*="/cart/add"]');
  }

  _findSubmitButton(form) {
    if (!form) return null;
    return form.querySelector('button[type="submit"][name="add"], button[type="submit"]');
  }

  _captureCommitted() {
    const root = this._sectionRoot();
    const form = this._findForm(root);
    const idInput = form ? form.querySelector('input[name="id"]') : null;
    const state = root ? root.querySelector('[data-variant-state]') : null;
    const variantId = idInput
      ? (idInput.value || '')
      : (state ? (state.getAttribute('data-selected-variant-id') || '') : '');
    const btn = this._findSubmitButton(form);
    let available = false;
    if (state && state.hasAttribute('data-variant-available')) {
      available = state.getAttribute('data-variant-available') === 'true';
    } else if (btn) {
      available = !btn.hasAttribute('data-sold-out') && !btn.hasAttribute('data-unavailable');
    }
    return {
      ids: this._selectedOptionValueIds(),
      variantId,
      available,
    };
  }

  _setFormError(message) {
    const root = this._sectionRoot();
    const el = root ? root.querySelector('[data-product-form-error]') : null;
    if (!el) return;
    if (message) {
      el.textContent = message;
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  }

  _applyButtonState(submitBtn, stateName) {
    if (!submitBtn) return;
    if (stateName === 'pending') {
      submitBtn.disabled = true;
      submitBtn.setAttribute('data-pending', '');
      submitBtn.setAttribute('aria-busy', 'true');
      return;
    }

    submitBtn.removeAttribute('data-pending');
    submitBtn.removeAttribute('aria-busy');
    submitBtn.removeAttribute('data-unavailable');
    submitBtn.removeAttribute('data-sold-out');

    if (stateName === 'unavailable') {
      submitBtn.disabled = true;
      submitBtn.setAttribute('data-unavailable', '');
      if (this._labels.unavailable) submitBtn.textContent = this._labels.unavailable;
    } else if (stateName === 'sold_out') {
      submitBtn.disabled = true;
      submitBtn.setAttribute('data-sold-out', '');
      if (this._labels.soldOut) submitBtn.textContent = this._labels.soldOut;
    } else {
      submitBtn.disabled = false;
      if (this._labels.add) submitBtn.textContent = this._labels.add;
    }
  }

  _setPendingState() {
    this._setFormError('');
    const root = this._sectionRoot();
    const form = this._findForm(root);
    if (!form) return;

    this._applyButtonState(this._findSubmitButton(form), buyState({ pending: true }));
    const idInput = form.querySelector('input[name="id"]');
    if (idInput) {
      idInput.value = '';
      idInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  _restoreCommitted() {
    const committed = this._committed || { ids: [], variantId: '', available: false };
    for (const id of committed.ids) {
      const radio = this.querySelector(
        `input[type="radio"][data-option-value-id="${CSS.escape(id)}"]`
      );
      if (radio) {
        radio.checked = true;
        continue;
      }
      const opt = this.querySelector(
        `select[data-option-value-select] option[value="${CSS.escape(id)}"]`
      );
      if (opt && opt.parentElement) opt.parentElement.value = id;
    }

    const root = this._sectionRoot();
    const form = this._findForm(root);
    if (form) {
      const idInput = form.querySelector('input[name="id"]');
      if (idInput) {
        idInput.value = committed.variantId;
        idInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      this._applyButtonState(
        this._findSubmitButton(form),
        buyState({ pending: false, variantId: committed.variantId, available: committed.available })
      );
    }

    const priceWrap = root ? root.querySelector('[data-product-price]') : null;
    if (priceWrap) {
      priceWrap.hidden = !committed.variantId;
    }

    this._setFormError(this._labels.error);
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

    const form = this._findForm(root);
    if (form) {
      const idInput = form.querySelector('input[name="id"]');
      if (idInput) {
        idInput.value = selectedId;
        idInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const submitBtn = this._findSubmitButton(form);
      this._applyButtonState(
        submitBtn,
        buyState({ pending: false, variantId: selectedId, available })
      );

      const formId = form.getAttribute('id') || '';
      const qtyInput = (formId && root.querySelector(`[form="${CSS.escape(formId)}"][name="quantity"]`)) ||
        form.querySelector('input[name="quantity"]');
      if (qtyInput) {
        qtyInput.min = qtyMin;
        qtyInput.step = qtyStep;
        if (qtyMax !== '') {
          qtyInput.max = qtyMax;
        } else {
          qtyInput.removeAttribute('max');
        }
        const clamped = clampCartQty(qtyInput.value, {
          min: qtyMin,
          max: qtyMax !== '' ? qtyMax : null,
          step: qtyStep,
        });
        qtyInput.value = String(clamped);
        qtyInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    const priceWrap = root.querySelector('[data-product-price]');
    if (priceWrap) {
      priceWrap.hidden = !selectedId;
    }

    dispatch(EVENTS.VARIANT_CHANGED, {
      sectionId: this._sectionId || null,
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
    if (!target && optionPos) {
      target = this.querySelector(
        `select[data-option-value-select][data-option-position="${CSS.escape(optionPos)}"]`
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
    this._setPendingState();

    let html = '';
    try {
      const response = await fetch(requestUrl, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!response.ok) {
        if (this.isConnected && this._seq.isCurrent(token)) {
          this._restoreCommitted();
        }
        return;
      }
      html = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (this.isConnected && this._seq.isCurrent(token)) {
        this._restoreCommitted();
      }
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
      if (this._updateUrl) {
        const nextUrl = buildVariantUrl(targetUrl, null) || targetUrl;
        window.history.replaceState({}, '', nextUrl);
      }
      const nextPicker = root.querySelector('ironwood-variant-picker');
      if (nextPicker) {
        const nextFocus = nextPicker.querySelector(
          `input[type="radio"][data-option-position="${CSS.escape(optionPos)}"]:checked`
        );
        if (nextFocus) nextFocus.focus({ preventScroll: true });
      }
      return;
    }

    const nextState = doc.querySelector('[data-variant-state]');
    if (!nextState) {
      this._restoreCommitted();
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

    const nextPlans = doc.querySelector('[data-selling-plans-slot]');
    const currentPlans = root.querySelector('[data-selling-plans-slot]');
    if (nextPlans && currentPlans) {
      currentPlans.innerHTML = nextPlans.innerHTML;
    }

    const currentState = root.querySelector('[data-variant-state]');
    if (currentState) {
      currentState.replaceWith(nextState.cloneNode(true));
    }
    this._updateBuyControls(nextState);
    const selectedId = nextState.getAttribute('data-selected-variant-id') || '';
    const available = nextState.getAttribute('data-variant-available') === 'true';
    this._committed = {
      ids: this._selectedOptionValueIds(),
      variantId: selectedId,
      available,
    };
    if (this._updateUrl) {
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
