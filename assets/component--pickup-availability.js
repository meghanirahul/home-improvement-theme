/**
 * component--pickup-availability.js -- IronwoodPickupAvailability
 *
 * Fetches {root}variants/{id}/?section_id=pickup-availability on init and on
 * matching EVENTS.VARIANT_CHANGED events. Uses AbortController and
 * createSequence() so only the latest response renders. Stays hidden when no
 * variant is selected, no pickup location is returned, or the request fails.
 *
 * @module component--pickup-availability
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import {
  buildPickupUrl,
  createSequence,
  isMatchingSection,
} from '@ironwood/core--commerce-logic';
import { EVENTS } from '@ironwood/core--events';

export class IronwoodPickupAvailability extends BaseElement {
  init() {
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._rootUrl = this.getAttribute('data-root-url') || '/';
    this._variantId = this.getAttribute('data-variant-id') || '';
    this._content = this.qs('[data-pickup-content]');
    this._seq = createSequence();
    this._controller = null;

    if (!this._content) {
      this._clearAndHide();
      return;
    }

    this.on(document, EVENTS.VARIANT_CHANGED, (e) => {
      const detail = e.detail || {};
      if (!isMatchingSection(this._sectionId, detail.sectionId)) return;
      const nextVariantId = detail.variantId ? String(detail.variantId) : '';
      this._variantId = nextVariantId;
      this._fetchAvailability(nextVariantId);
    });

    if (this._variantId) {
      this._fetchAvailability(this._variantId);
    } else {
      this._clearAndHide();
    }
  }

  _clearAndHide() {
    if (this._content) {
      this._content.innerHTML = '';
    }
    this.hidden = true;
  }

  async _fetchAvailability(variantId) {
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }

    const requestUrl = buildPickupUrl(this._rootUrl, variantId);
    if (!requestUrl) {
      this._seq.next();
      this._clearAndHide();
      return;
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
      if (!response.ok) {
        if (this.isConnected && this._seq.isCurrent(token)) {
          this._clearAndHide();
        }
        return;
      }
      html = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (this.isConnected && this._seq.isCurrent(token)) {
        this._clearAndHide();
      }
      return;
    }

    if (!this.isConnected || !this._seq.isCurrent(token)) return;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fetched = doc.querySelector('[data-pickup-content]');
    const hasLocation = Boolean(
      (fetched && fetched.querySelector('[data-pickup-location]')) ||
      doc.querySelector('[data-pickup-location]')
    );

    if (!hasLocation || !this._content) {
      this._clearAndHide();
      return;
    }

    this._content.innerHTML = fetched ? fetched.innerHTML : '';
    this.hidden = !this._content.querySelector('[data-pickup-location]');
  }

  disconnectedCallback() {
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-pickup-availability', IronwoodPickupAvailability);
