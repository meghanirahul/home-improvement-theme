/**
 * component--product-recommendations.js -- IronwoodProductRecommendations
 *
 * Fetches related or complementary product recommendations once when near the
 * viewport using IntersectionObserver. Uses AbortController for cleanup and
 * stays hidden when no recommendation items are returned or on error.
 * Injected HTML contains no scripts; the host section loads all component JS.
 *
 * @module component--product-recommendations
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { shouldFetchRecommendations } from '@ironwood/core--commerce-logic';

export class IronwoodProductRecommendations extends BaseElement {
  init() {
    this._url = this.getAttribute('data-url') || '';
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._content = this.qs('[data-recommendations-content]');
    this._loaded = false;
    this._inFlight = false;
    this._controller = null;
    this._observer = null;

    if (!this._content) {
      this.removeAttribute('data-loaded');
      this.hidden = true;
      return;
    }

    if (this._content.querySelector('[data-recommendations-item]')) {
      this._loaded = true;
      this.setAttribute('data-loaded', 'true');
      this.hidden = false;
      return;
    }

    if (!shouldFetchRecommendations({ loaded: this._loaded, inFlight: this._inFlight, url: this._url })) {
      this.removeAttribute('data-loaded');
      this.hidden = true;
      return;
    }

    if (typeof IntersectionObserver !== 'function') {
      this._fetch();
      return;
    }

    this._observer = new IntersectionObserver(
      (entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        this._observer = null;
        this._fetch();
      },
      { rootMargin: '0px 0px 400px 0px' }
    );
    this._observer.observe(this);
  }

  async _fetch() {
    if (!shouldFetchRecommendations({ loaded: this._loaded, inFlight: this._inFlight, url: this._url })) {
      return;
    }

    this._inFlight = true;
    const controller = new AbortController();
    this._controller = controller;

    let html = '';
    try {
      const response = await fetch(this._url, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!response.ok) {
        if (this.isConnected) {
          this.removeAttribute('data-loaded');
          this.hidden = true;
        }
        return;
      }
      html = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (this.isConnected) {
        this.removeAttribute('data-loaded');
        this.hidden = true;
      }
      return;
    } finally {
      this._inFlight = false;
      if (this._controller === controller) {
        this._controller = null;
      }
    }

    if (!this.isConnected || !this._content) return;

    this._loaded = true;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fetched = doc.querySelector('[data-recommendations-content]');
    if (!fetched || !fetched.querySelector('[data-recommendations-item]')) {
      this._content.innerHTML = '';
      this.removeAttribute('data-loaded');
      this.hidden = true;
      return;
    }

    this._content.innerHTML = fetched.innerHTML;
    this.setAttribute('data-loaded', 'true');
    this.hidden = false;
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
    this._inFlight = false;
    super.disconnectedCallback();
  }
}

registerElement('ironwood-product-recommendations', IronwoodProductRecommendations);
