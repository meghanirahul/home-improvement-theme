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
import { IronwoodDrawer } from '@ironwood/component--drawer';

export class IronwoodCartDrawer extends IronwoodDrawer {
  init() {
    super.init();
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._cartUrl = this.getAttribute('data-cart-url') || '';
    this.dataset.cartDrawerUpgraded = '';

    this.on(document, EVENTS.CART_UPDATED, (e) => {
      this._handleCartUpdated(e.detail || {});
    });

    this.on(document, 'click', (e) => {
      const link = e.target.closest('[data-header-cart]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      this.open(link);
    });
  }

  _updateCount(count) {
    if (!Number.isFinite(count)) return;
    const el = this.qs('[data-cart-drawer-count]');
    if (el) el.textContent = `(${count})`;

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
