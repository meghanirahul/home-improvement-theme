/**
 * component--scrolling-text.js -- IronwoodScrollingText (N05)
 * Pause/play toggle for marquee text band. Static under prefers-reduced-motion.
 * @module component--scrolling-text
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';

export class IronwoodScrollingText extends BaseElement {
  init() {
    this._btn = this.qs('[data-marquee-toggle]');
    this._track = this.qs('[data-marquee-track]');
    this._labelPause = this.getAttribute('data-label-pause') || 'Pause';
    this._labelPlay = this.getAttribute('data-label-play') || 'Play';
    if (!this._btn || !this._track) return;

    this._paused = false;
    this._editorPaused = false;
    const sync = () => {
      const paused = this._paused || this._editorPaused;
      this._track.classList.toggle('scrolling-text__track--paused', paused);
      this._btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      this._btn.textContent = paused ? this._labelPlay : this._labelPause;
    };
    const matchesSection = (event) => {
      const owner = this.closest('[id^="shopify-section-"]');
      if (!owner) return false;
      if (event.target instanceof Element && (owner === event.target || owner.contains(event.target))) return true;
      return Boolean(event.detail?.sectionId && owner.id === `shopify-section-${event.detail.sectionId}`);
    };

    this.on(this._btn, 'click', () => {
      this._paused = !this._paused;
      sync();
    });
    this.on(document, 'shopify:section:select', (e) => {
      if (matchesSection(e)) { this._editorPaused = true; sync(); }
    });
    this.on(document, 'shopify:section:deselect', (e) => {
      if (matchesSection(e)) { this._editorPaused = false; sync(); }
    });
    this.on(document, 'shopify:block:select', (e) => {
      if (e.target instanceof Element && this.contains(e.target)) { this._editorPaused = true; sync(); }
    });
    this.on(document, 'shopify:block:deselect', (e) => {
      if (e.target instanceof Element && this.contains(e.target)) { this._editorPaused = false; sync(); }
    });
  }
}

registerElement('ironwood-scrolling-text', IronwoodScrollingText);
