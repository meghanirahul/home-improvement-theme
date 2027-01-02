/**
 * component--image-gallery.js -- IronwoodImageGallery (N04)
 * Lazy-loads the vendored PhotoSwipe 5 lightbox on click only.
 * Real <a href="full-res-image"> links work without JS.
 * @module component--image-gallery
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';

let pswpCssPromise = null;
let pswpLightboxPromise = null;

function ensurePswpCss(href) {
  if (!href || document.querySelector('link[data-ironwood-pswp-css]')) return Promise.resolve();
  if (!pswpCssPromise) {
    pswpCssPromise = new Promise((resolve) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute('data-ironwood-pswp-css', '');
      link.onload = () => resolve();
      link.onerror = () => resolve();
      document.head.appendChild(link);
    });
  }
  return pswpCssPromise;
}

function loadLightbox() {
  if (!pswpLightboxPromise) {
    pswpLightboxPromise = import('photoswipe/lightbox').then((m) => m.default || m);
  }
  return pswpLightboxPromise;
}

export class IronwoodImageGallery extends BaseElement {
  init() {
    this._enabled = this.getAttribute('data-gallery-zoom-enabled') !== 'false';
    this._pswpCss = this.getAttribute('data-pswp-css') || '';
    if (!this._enabled) return;

    this.on(this, 'click', (e) => {
      const link = e.target.closest('[data-gallery-item-link]');
      if (!link || !this.contains(link)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const links = this.qsa('[data-gallery-item-link]');
      const idx = links.indexOf(link);
      if (idx >= 0) this._open(links, idx, link);
    });
  }

  async _open(links, index, trigger) {
    const dataSource = links.map((a) => ({
      src: a.href,
      width: Number(a.getAttribute('data-pswp-width') || 1200),
      height: Number(a.getAttribute('data-pswp-height') || 1200),
      alt: a.querySelector('img')?.alt || '',
    }));
    await ensurePswpCss(this._pswpCss);
    let PhotoSwipeLightbox;
    try {
      PhotoSwipeLightbox = await loadLightbox();
    } catch {
      window.location.href = links[index].href;
      return;
    }
    if (!this.isConnected) return;
    if (!this._lightbox) {
      this._lightbox = new PhotoSwipeLightbox({
        dataSource,
        pswpModule: () => import('photoswipe'),
        escKey: true,
        wheelToZoom: true,
        showHideAnimationType: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'zoom',
      });
      this._lightbox.on('close', () => {
        if (this._lastTrigger?.isConnected) this._lastTrigger.focus();
        this._lastTrigger = null;
      });
      this._lightbox.init();
    } else {
      this._lightbox.options.dataSource = dataSource;
    }
    this._lastTrigger = trigger;
    this._lightbox.loadAndOpen(index);
  }

  disconnectedCallback() {
    this.cleanup();
    super.disconnectedCallback();
  }

  cleanup() {
    if (this._lightbox) {
      this._lightbox.destroy();
      this._lightbox = null;
    }
  }
}

registerElement('ironwood-image-gallery', IronwoodImageGallery);
