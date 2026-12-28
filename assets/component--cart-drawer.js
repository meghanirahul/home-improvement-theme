/**
 * component--cart-drawer.js -- IronwoodCartDrawer
 *
 * Extends IronwoodDrawer (focus trap, Escape, scroll lock, focus return).
 * Refreshes drawer markup via Section Rendering when theme:cart:updated fires.
 * Never opens on theme:cart:updated alone -- only an explicit trigger or a
 * successful add from <ironwood-product-form> calls open().
 *
 * Attributes:
 *   data-section-id -- Shopify section ID for Section Rendering updates.
 *   data-cart-url   -- Locale-aware routes.cart_url fallback for GET ?sections=.
 *   data-side       -- Inherited from IronwoodDrawer (default "end").
 *
 * @module component--cart-drawer
 */

import { registerElement } from '@ironwood/core--base-element';
import { extractSectionHtml } from '@ironwood/core--commerce-logic';
import { EVENTS } from '@ironwood/core--events';
import { get as requestGet } from '@ironwood/core--request';
import { IronwoodDrawer } from './component--drawer.js';

export class IronwoodCartDrawer extends IronwoodDrawer {
  init() {
    super.init();
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._cartUrl = this.getAttribute('data-cart-url') || '';
    this.dataset.cartDrawerUpgraded = '';

    this.on(document, EVENTS.CART_UPDATED, (e) => {
      this._handleCartUpdated(e.detail || {});
    });
  }

  _updateCount(count) {
    const el = this.qs('[data-cart-drawer-count]');
    if (!el || !Number.isFinite(count)) return;
    el.textContent = `(${count})`;
  }

  _replaceFromSections(sections) {
    if (!this._sectionId) return false;
    const html = extractSectionHtml(sections, this._sectionId);
    if (html === null) return false;

    const region = this.qs('[data-cart-region]');
    if (!region) return false;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nextRegion = doc.querySelector('[data-cart-region]');
    if (!nextRegion) return false;

    region.innerHTML = nextRegion.innerHTML;
    const nextCount = nextRegion.getAttribute('data-cart-count');
    if (nextCount !== null) {
      region.setAttribute('data-cart-count', nextCount);
      this._updateCount(Number(nextCount));
    }

    const updateBtn = this.qs('[data-cart-update-btn]');
    if (updateBtn) updateBtn.hidden = true;
    return true;
  }

  async _refreshViaSectionGet() {
    if (!this._sectionId || !this._cartUrl) return false;
    const sep = this._cartUrl.includes('?') ? '&' : '?';
    const url = `${this._cartUrl}${sep}sections=${encodeURIComponent(this._sectionId)}`;
    const res = await requestGet(url, `cart-drawer:${this._sectionId}`);
    if (!this.isConnected || !res.ok || !res.data) return false;
    return this._replaceFromSections(res.data);
  }

  _handleCartUpdated(detail) {
    if (detail.cart && Number.isFinite(Number(detail.cart.item_count))) {
      this._updateCount(Number(detail.cart.item_count));
    }

    if (detail.sections && this._replaceFromSections(detail.sections)) {
      return;
    }

    // Avoid racing with an in-drawer <ironwood-cart-items> mutation that will
    // redraw via Section Rendering and render its inline error afterward.
    const selfBusy = this.querySelector('[data-cart-line][aria-busy="true"]');
    if (selfBusy) return;

    this._refreshViaSectionGet();
  }
}

registerElement('ironwood-cart-drawer', IronwoodCartDrawer);
