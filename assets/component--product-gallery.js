/**
 * component--product-gallery.js -- IronwoodProductGallery
 *
 * Progressive enhancement over stacked product media:
 *   - Upgrades viewport to horizontal CSS scroll-snap swipe.
 *   - Thumbnail buttons with aria-current and RTL-aware arrow keys via
 *     galleryKeyIndex() from @ironwood/core--commerce-logic.
 *   - Switches slide on EVENTS.VARIANT_CHANGED using mediaIndexForId().
 *   - Pauses inactive videos / models on switch.
 *   - Opens high-resolution image zoom in existing <ironwood-dialog>.
 *
 * @module component--product-gallery
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { galleryKeyIndex, mediaIndexForId } from '@ironwood/core--commerce-logic';
import { EVENTS } from '@ironwood/core--events';

export class IronwoodProductGallery extends BaseElement {
  init() {
    this._viewport = this.qs('[data-gallery-viewport]');
    this._slides = this.qsa('[data-gallery-slide]');
    this._thumbs = this.qsa('[data-gallery-thumb]');
    this._productId = this.getAttribute('data-product-id') || '';
    this._zoomDialogId = this.getAttribute('data-zoom-dialog-id') || '';
    const rawIds = this.getAttribute('data-media-ids') || '';
    this._mediaIds = rawIds ? rawIds.split(',').map((s) => s.trim()).filter(Boolean) : [];
    this._activeIndex = 0;

    if (!this._viewport || this._slides.length === 0) return;

    this.setAttribute('data-gallery-upgraded', '');

    const currentThumbIdx = this._thumbs.findIndex((t) => t.getAttribute('aria-current') === 'true');
    if (currentThumbIdx >= 0) {
      this._activeIndex = currentThumbIdx;
    }

    this._initModelViewerUi();
    this._bindEvents();
  }

  _dir() {
    return document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  }

  _pauseOtherMedia(activeIdx) {
    this._slides.forEach((slide, idx) => {
      if (idx === activeIdx) return;
      for (const video of slide.querySelectorAll('video')) {
        if (!video.paused) video.pause();
      }
      for (const model of slide.querySelectorAll('model-viewer')) {
        if (typeof model.pause === 'function') model.pause();
      }
      for (const iframe of slide.querySelectorAll('iframe')) {
        try {
          iframe.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }),
            '*'
          );
          iframe.contentWindow?.postMessage(
            JSON.stringify({ method: 'pause' }),
            '*'
          );
        } catch (_) {
          // Cross-origin iframe guard.
        }
      }
    });
  }

  _setActive(index, scroll = true) {
    if (index < 0 || index >= this._slides.length) return;
    this._activeIndex = index;

    this._thumbs.forEach((thumb, idx) => {
      thumb.setAttribute('aria-current', idx === index ? 'true' : 'false');
    });

    this._pauseOtherMedia(index);

    const slide = this._slides[index];
    if (scroll && slide && this._viewport) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      slide.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        inline: 'start',
        block: 'nearest',
      });
    }
  }

  selectMediaById(mediaId) {
    if (!mediaId) return;
    const idx = mediaIndexForId(this._mediaIds, mediaId);
    if (idx >= 0) {
      this._setActive(idx, true);
    }
  }

  _openZoom(btn) {
    if (!this._zoomDialogId) return;
    const dialogEl = document.getElementById(this._zoomDialogId);
    if (!dialogEl) return;
    const body = dialogEl.querySelector('[data-zoom-body]');
    const src = btn.getAttribute('data-zoom-src') || '';
    const alt = btn.getAttribute('data-zoom-alt') || '';
    if (body && src) {
      let img = body.querySelector('[data-zoom-image]');
      if (!img) {
        img = document.createElement('img');
        img.className = 'product-zoom__img';
        img.setAttribute('data-zoom-image', '');
        body.appendChild(img);
      }
      img.src = src;
      img.alt = alt;
    }
    if (typeof dialogEl.open === 'function') {
      dialogEl.open(btn);
    }
  }

  _initModelViewerUi() {
    if (!this.qs('model-viewer')) return;
    if (window.Shopify && typeof window.Shopify.loadFeatures === 'function') {
      window.Shopify.loadFeatures([
        {
          name: 'model-viewer-ui',
          version: '1.0',
          onLoad: () => {},
        },
      ]);
    }
  }

  _bindEvents() {
    this.on(this, 'click', (e) => {
      const thumb = e.target.closest('[data-gallery-thumb]');
      if (thumb && this.contains(thumb)) {
        const idx = Number(thumb.getAttribute('data-media-index'));
        if (Number.isInteger(idx)) {
          this._setActive(idx, true);
        }
        return;
      }

      const zoomBtn = e.target.closest('[data-gallery-zoom]');
      if (zoomBtn && this.contains(zoomBtn)) {
        this._openZoom(zoomBtn);
      }
    });

    this.on(this, 'keydown', (e) => {
      const thumb = e.target.closest('[data-gallery-thumb]');
      if (!thumb || !this.contains(thumb) || this._thumbs.length <= 1) return;
      const curIdx = this._thumbs.indexOf(thumb);
      const nextIdx = galleryKeyIndex(e.key, curIdx, this._thumbs.length, this._dir());
      if (nextIdx >= 0 && nextIdx !== curIdx) {
        e.preventDefault();
        this._setActive(nextIdx, true);
        this._thumbs[nextIdx].focus();
      }
    });

    this.on(document, EVENTS.VARIANT_CHANGED, (e) => {
      const detail = e.detail || {};
      if (this._productId && detail.productId && String(detail.productId) !== String(this._productId)) {
        return;
      }
      if (detail.featuredMediaId) {
        this.selectMediaById(detail.featuredMediaId);
      }
    });
  }
}

registerElement('ironwood-product-gallery', IronwoodProductGallery);
