/**
 * component--deferred-media.js -- IronwoodDeferredMedia (H06)
 * Loads deferred <template> media only on explicit user interaction.
 * Never autoplays with sound on page load.
 * @module component--deferred-media
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';

export class IronwoodDeferredMedia extends BaseElement {
  init() {
    this._trigger = this.qs('[data-deferred-trigger]');
    this._template = this.qs('template[data-deferred-template]');
    if (!this._trigger || !this._template) return;

    this.on(this._trigger, 'click', () => this.load());
  }

  load() {
    if (this.hasAttribute('data-loaded') || !this._template) return;
    const content = this._template.content.cloneNode(true);
    this.setAttribute('data-loaded', '');
    this._trigger?.remove();
    this.appendChild(content);
    const media = this.querySelector('video, iframe');
    if (media && typeof media.focus === 'function') {
      media.focus({ preventScroll: true });
    }
  }
}

registerElement('ironwood-deferred-media', IronwoodDeferredMedia);
