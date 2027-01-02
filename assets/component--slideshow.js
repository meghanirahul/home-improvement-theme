/**
 * component--slideshow.js -- IronwoodSlideshow (H03)
 * Progressive enhancement over CSS scroll-snap track.
 * Respects prefers-reduced-motion; autoplay off unless data-autoplay="true".
 * @module component--slideshow
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';

export class IronwoodSlideshow extends BaseElement {
  init() {
    this._track = this.qs('[data-slideshow-track]');
    this._slides = this.qsa('[data-slideshow-slide]');
    this._dots = this.qsa('[data-slideshow-dot]');
    this._pauseBtn = this.qs('[data-slideshow-pause]');
    this._labelPause = this.getAttribute('data-label-pause') || 'Pause';
    this._labelPlay = this.getAttribute('data-label-play') || 'Play';
    this._intervalMs = Math.max(2000, parseInt(this.getAttribute('data-interval') || '5000', 10) || 5000);
    this._index = 0;
    this._timer = null;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._playing = !reduced && this.getAttribute('data-autoplay') === 'true' && this._slides.length > 1;
    this._editorPaused = false;
    this._sectionSelected = false;

    if (!this._track || this._slides.length <= 1) return;

    const prev = this.qs('[data-slideshow-prev]');
    const next = this.qs('[data-slideshow-next]');
    if (prev) this.on(prev, 'click', () => this.goTo(this._index - 1));
    if (next) this.on(next, 'click', () => this.goTo(this._index + 1));

    this._dots.forEach((dot) => {
      this.on(dot, 'click', () => {
        const idx = parseInt(dot.getAttribute('data-slideshow-dot') || '0', 10);
        this.goTo(idx);
      });
    });

    if (this._pauseBtn) {
      this.on(this._pauseBtn, 'click', () => {
        this._playing = !this._playing;
        this._syncPauseBtn();
        this._shouldAutoplay() ? this._startAutoplay() : this._stopAutoplay();
      });
    }

    this.on(this, 'mouseenter', () => this._stopAutoplay());
    this.on(this, 'mouseleave', () => { if (this._shouldAutoplay()) this._startAutoplay(); });
    this.on(this, 'focusin', () => this._stopAutoplay());
    this.on(document, 'visibilitychange', () => {
      if (document.hidden) this._stopAutoplay();
      else if (this._shouldAutoplay()) this._startAutoplay();
    });

    this.on(document, 'shopify:section:select', (e) => {
      if (this._matchesSectionEvent(e)) {
        this._sectionSelected = true;
        this._stopAutoplay();
      }
    });
    this.on(document, 'shopify:section:deselect', (e) => {
      if (this._matchesSectionEvent(e)) {
        this._sectionSelected = false;
        if (this._shouldAutoplay()) this._startAutoplay();
      }
    });
    this.on(document, 'shopify:block:select', (e) => {
      const slide = e.target?.closest?.('[data-slideshow-slide]');
      if (!slide || !this.contains(slide)) return;
      const idx = this._slides.indexOf(slide);
      this._editorPaused = true;
      this._stopAutoplay();
      if (idx >= 0) this.goTo(idx, true);
    });
    this.on(document, 'shopify:block:deselect', (e) => {
      const slide = e.target?.closest?.('[data-slideshow-slide]');
      if (!slide || !this.contains(slide)) return;
      this._editorPaused = false;
      if (this._shouldAutoplay()) this._startAutoplay();
    });

    this.on(this._track, 'scroll', () => {
      const w = this._track.clientWidth || 1;
      const nextIdx = Math.round(Math.abs(this._track.scrollLeft) / w);
      if (nextIdx !== this._index && nextIdx >= 0 && nextIdx < this._slides.length) {
        this._index = nextIdx;
        this._syncDots();
      }
    }, { passive: true });

    this._syncPauseBtn();
    if (this._shouldAutoplay()) this._startAutoplay();
  }

  _matchesSectionEvent(event) {
    const owner = this.closest('[id^="shopify-section-"]');
    if (owner && event.target instanceof Element && (owner === event.target || owner.contains(event.target))) {
      return true;
    }
    const id = event.detail?.sectionId;
    return Boolean(owner && id && owner.id === `shopify-section-${id}`);
  }

  _shouldAutoplay() {
    return this._playing && !this._editorPaused && !this._sectionSelected && this._slides.length > 1;
  }

  goTo(rawIndex, instant = false) {
    const count = this._slides.length;
    if (count === 0) return;
    const nextIdx = ((rawIndex % count) + count) % count;
    this._index = nextIdx;
    const slide = this._slides[nextIdx];
    if (slide && this._track) {
      const delta = slide.getBoundingClientRect().left - this._track.getBoundingClientRect().left;
      const behavior = instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      this._track.scrollBy({ left: delta, behavior });
    }
    this._syncDots();
  }

  _syncDots() {
    this._dots.forEach((dot, i) => {
      dot.setAttribute('aria-selected', i === this._index ? 'true' : 'false');
    });
  }

  _syncPauseBtn() {
    if (!this._pauseBtn) return;
    this._pauseBtn.setAttribute('aria-pressed', this._playing ? 'false' : 'true');
    const lbl = this._playing ? this._labelPause : this._labelPlay;
    this._pauseBtn.setAttribute('aria-label', lbl);
    this._pauseBtn.textContent = lbl;
  }

  _startAutoplay() {
    this._stopAutoplay();
    if (!this._shouldAutoplay()) return;
    this._timer = setInterval(() => this.goTo(this._index + 1), this._intervalMs);
  }

  _stopAutoplay() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  disconnectedCallback() {
    this._stopAutoplay();
    super.disconnectedCallback();
  }
}

registerElement('ironwood-slideshow', IronwoodSlideshow);
