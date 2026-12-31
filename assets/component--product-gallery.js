/**
 * component--product-gallery.js -- IronwoodProductGallery
 *
 * Progressive enhancement over CSS scroll-snap product media:
 *   - Dynamically imports Embla Carousel 8.6.0 according to data-load-mode
 *     ("visible" default, "load", "interaction").
 *   - Syncs main slideshow and thumbnail slideshow both ways.
 *   - Previous/next buttons, pagination dots, "n / total" counter, swipe,
 *     drag, RTL-aware arrow keys (galleryKeyIndex), polite live region.
 *   - Switches both carousels on EVENTS.VARIANT_CHANGED (section-scoped).
 *   - Pauses inactive video, external_video iframe, and model-viewer on switch.
 *   - Grid/stacked layouts scroll smoothly to the variant's media item.
 *   - Full cleanup on disconnect / section unload.
 *
 * @module component--product-gallery
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import {
  galleryCounterText,
  galleryKeyIndex,
  isMatchingSection,
  mediaIndexForId,
  shouldLoadGalleryNow,
} from '@ironwood/core--commerce-logic';
import { EVENTS } from '@ironwood/core--events';

let emblaModulePromise = null;

function loadEmbla() {
  if (!emblaModulePromise) {
    emblaModulePromise = import('embla-carousel').then((m) => m.default || m);
  }
  return emblaModulePromise;
}

export class IronwoodProductGallery extends BaseElement {
  init() {
    this._viewport = this.qs('[data-gallery-viewport]');
    this._container = this.qs('[data-gallery-container]');
    this._slides = this.qsa('[data-gallery-slide]');
    this._thumbsViewport = this.qs('[data-gallery-thumbs-viewport]');
    this._thumbsContainer = this.qs('[data-gallery-thumbs-container]');
    this._thumbs = this.qsa('[data-gallery-thumb]');
    this._prevBtn = this.qs('[data-gallery-prev]');
    this._nextBtn = this.qs('[data-gallery-next]');
    this._dotsWrap = this.qs('[data-gallery-dots]');
    this._dots = this.qsa('[data-gallery-dot]');
    this._counter = this.qs('[data-gallery-counter]');
    this._live = this.qs('[data-gallery-live]');

    this._sectionId = this.getAttribute('data-section-id') || '';
    this._productId = this.getAttribute('data-product-id') || '';
    this._zoomDialogId = this.getAttribute('data-zoom-dialog-id') || '';
    this._layout = this.getAttribute('data-gallery-layout') || 'slideshow';
    this._thumbPosition = this.getAttribute('data-thumb-position') || 'left';
    this._loadMode = this.getAttribute('data-load-mode') || 'visible';
    this._slideOfTpl = this.getAttribute('data-label-slide-of') || '';
    this._compact = this.hasAttribute('data-compact');

    const rawIds = this.getAttribute('data-media-ids') || '';
    this._mediaIds = rawIds ? rawIds.split(',').map((s) => s.trim()).filter(Boolean) : [];

    this._embla = null;
    this._thumbEmbla = null;
    this._emblaLoading = false;
    this._pendingIndex = null;
    this._destroyed = false;
    this._loadObserver = null;
    this._mq = null;
    this._onMqChange = null;
    this._thumbAxis = null;

    if (this._slides.length === 0) return;

    const currentThumbIdx = this._thumbs.findIndex((t) => t.getAttribute('aria-current') === 'true');
    this._activeIndex = currentThumbIdx >= 0 ? currentThumbIdx : 0;

    this._syncControls(this._activeIndex, false);
    this._initModelViewerUi();
    this._bindEvents();

    if (this._layout === 'slideshow' && this._viewport && this._slides.length > 1) {
      this._scheduleEmblaLoad();
    } else if (this._activeIndex > 0) {
      this._scrollStaticToSlide(this._activeIndex, 'auto');
    }
  }

  disconnectedCallback() {
    this._destroyed = true;
    this._loadObserver?.disconnect();
    this._loadObserver = null;
    if (this._mq && this._onMqChange) {
      if (typeof this._mq.removeEventListener === 'function') {
        this._mq.removeEventListener('change', this._onMqChange);
      } else if (typeof this._mq.removeListener === 'function') {
        this._mq.removeListener(this._onMqChange);
      }
    }
    this._mq = null;
    this._onMqChange = null;
    this._destroyEmbla();
    super.disconnectedCallback();
  }

  _destroyEmbla() {
    if (this._embla) {
      try {
        this._embla.destroy();
      } catch (_) {
        // Ignore teardown errors on detached nodes.
      }
      this._embla = null;
    }
    if (this._thumbEmbla) {
      try {
        this._thumbEmbla.destroy();
      } catch (_) {
        // Ignore teardown errors on detached nodes.
      }
      this._thumbEmbla = null;
    }
    this._thumbAxis = null;
    this.removeAttribute('data-gallery-upgraded');
  }

  _isRtl() {
    return document.documentElement.dir === 'rtl';
  }

  _reducedMotion() {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  _desiredThumbAxis() {
    if (this._thumbPosition !== 'left' || this._compact) return 'x';
    const isDesktop =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(min-width: 62rem)').matches;
    return isDesktop ? 'y' : 'x';
  }

  _scheduleEmblaLoad() {
    if (shouldLoadGalleryNow(this._loadMode, { inView: false, interacted: false })) {
      this._ensureEmbla();
      return;
    }

    if (this._loadMode === 'visible') {
      if (typeof IntersectionObserver !== 'function') {
        this._ensureEmbla();
        return;
      }
      this._loadObserver?.disconnect();
      this._loadObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            this._loadObserver?.disconnect();
            this._loadObserver = null;
            this._ensureEmbla();
          }
        },
        { rootMargin: '200px 0px' }
      );
      this._loadObserver.observe(this);
    }

    const triggerLoad = () => {
      if (this._destroyed || this._embla || this._emblaLoading) return;
      if (shouldLoadGalleryNow(this._loadMode, { inView: true, interacted: true })) {
        this._loadObserver?.disconnect();
        this._loadObserver = null;
        this._ensureEmbla();
      }
    };
    this.on(this, 'pointerdown', triggerLoad, { once: true, passive: true });
    this.on(this, 'touchstart', triggerLoad, { once: true, passive: true });
    this.on(this, 'keydown', triggerLoad, { once: true });
    this.on(this, 'click', triggerLoad, { once: true });
  }

  async _ensureEmbla() {
    if (this._destroyed || this._embla || this._emblaLoading) return;
    if (this._layout !== 'slideshow' || !this._viewport || this._slides.length <= 1) return;
    this._emblaLoading = true;
    let EmblaCarousel;
    try {
      EmblaCarousel = await loadEmbla();
    } catch (_) {
      this._emblaLoading = false;
      return;
    }
    this._emblaLoading = false;
    if (this._destroyed || !this.isConnected || !this._viewport) return;

    const dir = this._isRtl() ? 'rtl' : 'ltr';
    const startIdx = this._pendingIndex != null ? this._pendingIndex : this._activeIndex;
    const duration = this._reducedMotion() ? 0 : 25;

    this._embla = EmblaCarousel(this._viewport, {
      align: 'start',
      containScroll: 'trimSnaps',
      direction: dir,
      duration,
      loop: false,
      startIndex: Math.max(0, Math.min(startIdx, this._slides.length - 1)),
    });

    this.setAttribute('data-gallery-upgraded', '');

    const onSelect = () => {
      if (!this._embla) return;
      const idx = this._embla.selectedScrollSnap();
      this._activeIndex = idx;
      this._syncControls(idx, true);
      this._pauseOtherMedia(idx);
      if (this._thumbEmbla) {
        this._thumbEmbla.scrollTo(idx, this._reducedMotion());
      }
    };

    this._embla.on('select', onSelect);
    this._embla.on('reInit', onSelect);

    this._initThumbEmbla(EmblaCarousel);
    if (typeof window.matchMedia === 'function') {
      this._mq = window.matchMedia('(min-width: 62rem)');
      this._onMqChange = () => {
        if (this._destroyed || !this._embla) return;
        this._initThumbEmbla(EmblaCarousel);
      };
      if (typeof this._mq.addEventListener === 'function') {
        this._mq.addEventListener('change', this._onMqChange);
      } else if (typeof this._mq.addListener === 'function') {
        this._mq.addListener(this._onMqChange);
      }
    }

    if (this._pendingIndex != null) {
      const target = this._pendingIndex;
      this._pendingIndex = null;
      this._embla.scrollTo(target, this._reducedMotion());
    }
    this._syncControls(this._embla.selectedScrollSnap(), false);
  }

  _initThumbEmbla(EmblaCarousel) {
    if (!this._thumbsViewport || this._thumbs.length <= 1) return;
    const axis = this._desiredThumbAxis();
    if (this._thumbEmbla && this._thumbAxis === axis) return;

    if (this._thumbEmbla) {
      try {
        this._thumbEmbla.destroy();
      } catch (_) {
        // Ignore teardown error.
      }
      this._thumbEmbla = null;
    }

    this._thumbAxis = axis;
    const opts = {
      axis,
      containScroll: 'keepSnaps',
      dragFree: true,
      duration: this._reducedMotion() ? 0 : 20,
      startIndex: this._activeIndex,
    };
    if (axis === 'x') {
      opts.direction = this._isRtl() ? 'rtl' : 'ltr';
    }
    this._thumbEmbla = EmblaCarousel(this._thumbsViewport, opts);
  }

  _syncControls(index, announce = false) {
    const count = this._slides.length;
    const safeIdx = Math.max(0, Math.min(index, count - 1));

    this._slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === safeIdx);
    });

    this._thumbs.forEach((thumb, idx) => {
      thumb.setAttribute('aria-current', idx === safeIdx ? 'true' : 'false');
    });

    this._dots.forEach((dot, idx) => {
      dot.setAttribute('aria-current', idx === safeIdx ? 'true' : 'false');
    });

    if (this._counter) {
      this._counter.textContent = galleryCounterText(safeIdx, count);
    }

    if (this._prevBtn) {
      const atStart = this._embla ? !this._embla.canScrollPrev() : safeIdx <= 0;
      this._prevBtn.disabled = atStart;
    }
    if (this._nextBtn) {
      const atEnd = this._embla ? !this._embla.canScrollNext() : safeIdx >= count - 1;
      this._nextBtn.disabled = atEnd;
    }

    if (announce && this._live) {
      const text = this._slideOfTpl
        ? this._slideOfTpl
            .replace('__INDEX__', String(safeIdx + 1))
            .replace('__TOTAL__', String(count))
        : galleryCounterText(safeIdx, count);
      this._live.textContent = text;
    }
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

  _scrollStaticToSlide(index, behavior) {
    const slide = this._slides[index];
    if (!slide) return;
    const resolved = behavior || (this._reducedMotion() ? 'auto' : 'smooth');
    if (this._layout === 'slideshow' && this._viewport) {
      const delta = slide.getBoundingClientRect().left - this._viewport.getBoundingClientRect().left;
      if (Math.abs(delta) > 0.5) {
        this._viewport.scrollBy({ left: delta, behavior: resolved });
      }
    } else if (typeof slide.scrollIntoView === 'function') {
      slide.scrollIntoView({ behavior: resolved, block: 'nearest' });
    }
  }

  _setActive(index, scroll = true, jump = false) {
    if (index < 0 || index >= this._slides.length) return;
    this._activeIndex = index;
    this._syncControls(index, true);
    this._pauseOtherMedia(index);

    if (!scroll) return;
    if (this._layout === 'slideshow') {
      if (this._embla) {
        this._embla.scrollTo(index, jump || this._reducedMotion());
        if (this._thumbEmbla) {
          this._thumbEmbla.scrollTo(index, jump || this._reducedMotion());
        }
      } else {
        this._pendingIndex = index;
        this._scrollStaticToSlide(index, jump ? 'auto' : undefined);
        this._ensureEmbla();
      }
    } else {
      this._scrollStaticToSlide(index, jump ? 'auto' : undefined);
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
      const prevBtn = e.target.closest('[data-gallery-prev]');
      if (prevBtn && this.contains(prevBtn)) {
        if (this._embla) {
          this._embla.scrollPrev();
        } else {
          this._setActive(this._activeIndex - 1, true);
        }
        return;
      }

      const nextBtn = e.target.closest('[data-gallery-next]');
      if (nextBtn && this.contains(nextBtn)) {
        if (this._embla) {
          this._embla.scrollNext();
        } else {
          this._setActive(this._activeIndex + 1, true);
        }
        return;
      }

      const dot = e.target.closest('[data-gallery-dot]');
      if (dot && this.contains(dot)) {
        const idx = Number(dot.getAttribute('data-media-index'));
        if (Number.isInteger(idx)) {
          this._setActive(idx, true);
        }
        return;
      }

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
      if (thumb && this.contains(thumb) && this._thumbs.length > 1) {
        const curIdx = this._thumbs.indexOf(thumb);
        const nextIdx = galleryKeyIndex(e.key, curIdx, this._thumbs.length, this._isRtl() ? 'rtl' : 'ltr');
        if (nextIdx >= 0 && nextIdx !== curIdx) {
          e.preventDefault();
          this._setActive(nextIdx, true);
          this._thumbs[nextIdx].focus();
        }
        return;
      }

      const vp = e.target.closest('[data-gallery-viewport]');
      if (vp && this.contains(vp) && this._layout === 'slideshow' && this._slides.length > 1) {
        const nextIdx = galleryKeyIndex(e.key, this._activeIndex, this._slides.length, this._isRtl() ? 'rtl' : 'ltr');
        if (nextIdx >= 0 && nextIdx !== this._activeIndex) {
          e.preventDefault();
          this._setActive(nextIdx, true);
        }
      }
    });

    this.on(document, EVENTS.VARIANT_CHANGED, (e) => {
      const detail = e.detail || {};
      if (!isMatchingSection(this._sectionId, detail.sectionId)) return;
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
