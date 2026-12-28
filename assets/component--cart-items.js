/**
 * component--cart-items.js -- IronwoodCartItems
 *
 * Progressive-enhancement wrapper for the cart page (and reusable with the
 * cart drawer in 4B-2). Uses core--cart + Section Rendering to update only
 * [data-cart-region], preserving focus, keeping accelerated checkout outside
 * the re-rendered region, and announcing changes in one aria-live region.
 *
 * No JS: native form with updates[], Update button, Remove links, and Checkout
 * continue to work normally.
 *
 * @module component--cart-items
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { createCart } from '@ironwood/core--cart';
import { extractSectionHtml } from '@ironwood/core--commerce-logic';
import { get as requestGet } from '@ironwood/core--request';
import { clearBusy, setBusy } from '@ironwood/core--utils';

const BUSY_OWNER = 'cart-items';

export class IronwoodCartItems extends BaseElement {
  init() {
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._routes = {
      cart_url: this.getAttribute('data-cart-url') || '',
      cart_add_url: this.getAttribute('data-cart-add-url') || '',
      cart_change_url: this.getAttribute('data-cart-change-url') || '',
      cart_update_url: this.getAttribute('data-cart-update-url') || '',
    };
    this._labels = {
      updated: this.getAttribute('data-label-updated') || '',
      adjusted: this.getAttribute('data-label-adjusted') || '',
      removed: this.getAttribute('data-label-removed') || '',
      noteSaved: this.getAttribute('data-label-note-saved') || '',
      error: this.getAttribute('data-label-error') || '',
    };

    if (!this._sectionId || !this._routes.cart_change_url) return;

    this._cart = createCart({ routes: this._routes });
    this._hideUpdateButton();
    this._bindEvents();
  }

  _region() {
    return this.qs('[data-cart-region]');
  }

  _live() {
    return this.qs('[data-cart-live]');
  }

  _accelerated() {
    return this.qs('[data-cart-accelerated]');
  }

  _hideUpdateButton() {
    const btn = this.qs('[data-cart-update-btn]');
    if (btn) btn.hidden = true;
  }

  _announce(message) {
    const live = this._live();
    if (!live || !message) return;
    live.textContent = '';
    // Force screen readers to re-announce identical consecutive messages.
    requestAnimationFrame(() => {
      if (this.isConnected && live) {
        live.textContent = message;
      }
    });
  }

  _formatAdjusted(count) {
    return this._labels.adjusted.replace(/\{\{\s*count\s*\}\}/g, String(count));
  }

  _findRow(lineKey) {
    if (!lineKey) return null;
    return this.qsa('[data-cart-line]').find(
      (el) => el.getAttribute('data-line-key') === lineKey
    ) || null;
  }

  _findNeighborKey(lineKey) {
    const rows = this.qsa('[data-cart-line]');
    const idx = rows.findIndex((el) => el.getAttribute('data-line-key') === lineKey);
    if (idx === -1) return null;
    const next = rows[idx + 1] || rows[idx - 1] || null;
    return next ? next.getAttribute('data-line-key') : null;
  }

  _setRowError(lineKey, message) {
    const row = this._findRow(lineKey);
    if (!row) {
      this._setSummaryError(message);
      return;
    }
    const errEl = row.querySelector('[data-cart-line-error]');
    if (!errEl) return;
    if (message) {
      errEl.textContent = message;
      errEl.hidden = false;
    } else {
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }

  _setSummaryError(message) {
    const errEl = this.qs('[data-cart-error]');
    if (!errEl) return;
    if (message) {
      errEl.textContent = message;
      errEl.hidden = false;
    } else {
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }

  _replaceRegion(sections) {
    const html = extractSectionHtml(sections, this._sectionId);
    if (html === null) return false;

    const region = this._region();
    if (!region) return false;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nextRegion = doc.querySelector('[data-cart-region]');
    if (!nextRegion) return false;

    region.innerHTML = nextRegion.innerHTML;
    this._hideUpdateButton();
    return true;
  }

  async _refreshSection() {
    if (!this._sectionId || !this._routes.cart_url) return false;
    const sep = this._routes.cart_url.includes('?') ? '&' : '?';
    const url = `${this._routes.cart_url}${sep}sections=${encodeURIComponent(this._sectionId)}`;
    const res = await requestGet(url, `cart-section:${this._sectionId}`);
    if (!this.isConnected || !res.ok || !res.data) return false;
    return this._replaceRegion(res.data);
  }

  _syncAccelerated(cart) {
    const acc = this._accelerated();
    if (acc && cart) {
      acc.hidden = !(Number(cart.item_count) > 0);
    }
    this._syncHeaderCart(cart);
  }

  _syncHeaderCart(cart) {
    if (!cart || !Number.isFinite(Number(cart.item_count))) return;
    const count = Number(cart.item_count);
    for (const link of document.querySelectorAll('[data-header-cart]')) {
      const badge = link.querySelector('[data-header-cart-count]');
      if (badge) {
        badge.textContent = String(count);
        badge.hidden = count <= 0;
      }
      if (count <= 0) {
        const label = link.getAttribute('data-label-zero');
        if (label) link.setAttribute('aria-label', label);
      } else if (count === 1) {
        const label = link.getAttribute('data-label-one');
        if (label) link.setAttribute('aria-label', label);
      } else {
        const tpl = link.getAttribute('data-label-other');
        if (tpl) link.setAttribute('aria-label', tpl.replace('__COUNT__', String(count)));
      }
    }
  }

  _restoreFocus(target) {
    if (!target) return;
    if (target.type === 'qty' && target.lineKey) {
      const row = this._findRow(target.lineKey);
      const input = row ? row.querySelector('[data-cart-line-input]') : null;
      if (input) {
        input.focus();
        return;
      }
    }
    if (target.type === 'remove' && target.neighborKey) {
      const row = this._findRow(target.neighborKey);
      const nextRemove = row ? row.querySelector('[data-cart-remove]') : null;
      if (nextRemove) {
        nextRemove.focus();
        return;
      }
    }
    const region = this._region();
    const fallback = region
      ? region.querySelector('a, button, input, textarea')
      : null;
    if (fallback) {
      fallback.focus();
    }
  }

  async _handleQtyChange(input) {
    const lineKey = input.getAttribute('data-line-key');
    if (!lineKey) return;

    const raw = parseInt(input.value, 10);
    const quantity = Number.isFinite(raw) && raw >= 0 ? raw : 0;
    const row = this._findRow(lineKey);

    this._setSummaryError('');
    this._setRowError(lineKey, '');
    if (row) setBusy(row, BUSY_OWNER);

    const res = await this._cart.change(lineKey, quantity, [this._sectionId]);
    if (!this.isConnected) return;

    if (res.sections) {
      this._replaceRegion(res.sections);
    } else if (!res.ok) {
      await this._refreshSection();
      if (!this.isConnected) return;
    }
    this._syncAccelerated(res.cart);

    const currentRow = this._findRow(lineKey);
    if (currentRow) clearBusy(currentRow, BUSY_OWNER);
    else if (row) clearBusy(row, BUSY_OWNER);

    if (res.ok) {
      if (res.status === 'adjusted') {
        const msg = this._formatAdjusted(res.quantity);
        this._setRowError(lineKey, msg);
        this._announce(msg);
      } else if (quantity === 0) {
        this._announce(this._labels.removed);
      } else {
        this._announce(this._labels.updated);
      }
      this._restoreFocus({ type: 'qty', lineKey });
      return;
    }

    const errMsg = res.error || this._labels.error;
    this._setRowError(lineKey, errMsg);
    this._announce(errMsg);
    if (currentRow) {
      const currentInput = currentRow.querySelector('[data-cart-line-input]');
      if (currentInput && typeof res.quantity === 'number') {
        currentInput.value = String(res.quantity);
      }
    }
  }

  async _handleRemove(link) {
    const lineKey = link.getAttribute('data-line-key');
    if (!lineKey) return;

    const row = this._findRow(lineKey);
    const neighborKey = this._findNeighborKey(lineKey);

    this._setSummaryError('');
    this._setRowError(lineKey, '');
    if (row) setBusy(row, BUSY_OWNER);

    const res = await this._cart.change(lineKey, 0, [this._sectionId]);
    if (!this.isConnected) return;

    if (res.sections) {
      this._replaceRegion(res.sections);
    } else if (!res.ok) {
      await this._refreshSection();
      if (!this.isConnected) return;
    }
    this._syncAccelerated(res.cart);

    const currentRow = this._findRow(lineKey);
    if (currentRow) clearBusy(currentRow, BUSY_OWNER);
    else if (row) clearBusy(row, BUSY_OWNER);

    if (res.ok) {
      this._announce(this._labels.removed);
      this._restoreFocus({ type: 'remove', neighborKey });
      return;
    }

    const errMsg = res.error || this._labels.error;
    this._setRowError(lineKey, errMsg);
    this._announce(errMsg);
  }

  async _handleNoteChange(textarea) {
    this._setSummaryError('');
    setBusy(textarea, BUSY_OWNER);

    const res = await this._cart.updateNote(textarea.value);
    if (!this.isConnected) return;

    clearBusy(textarea, BUSY_OWNER);

    if (res.ok) {
      this._announce(this._labels.noteSaved);
      return;
    }

    const errMsg = res.error || this._labels.error;
    this._setSummaryError(errMsg);
    this._announce(errMsg);
  }

  _bindEvents() {
    this.on(this, 'change', (e) => {
      const input = e.target.closest('[data-cart-line-input]');
      if (input && this.contains(input)) {
        this._handleQtyChange(input);
        return;
      }
      const note = e.target.closest('[data-cart-note]');
      if (note && this.contains(note)) {
        this._handleNoteChange(note);
      }
    });

    this.on(this, 'click', (e) => {
      const removeLink = e.target.closest('[data-cart-remove]');
      if (removeLink && this.contains(removeLink)) {
        e.preventDefault();
        this._handleRemove(removeLink);
      }
    });
  }
}

registerElement('ironwood-cart-items', IronwoodCartItems);
