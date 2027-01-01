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
    this.on(this._btn, 'click', () => {
      this._paused = !this._paused;
      this._track.classList.toggle('scrolling-text__track--paused', this._paused);
      this._btn.setAttribute('aria-pressed', this._paused ? 'true' : 'false');
      this._btn.textContent = this._paused ? this._labelPlay : this._labelPause;
    });
  }
}

registerElement('ironwood-scrolling-text', IronwoodScrollingText);
