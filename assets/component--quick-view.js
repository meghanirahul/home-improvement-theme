/**
 * component--quick-view.js -- IronwoodQuickView
 *
 * Progressive enhancement for "Choose options" links on multi-variant,
 * gift-card, and selling-plan product cards. Without JS they navigate to the
 * PDP; with JS they fetch {product.url}?section_id=quick-view and display the
 * server-rendered product-block markup inside a singleton ironwood-dialog.
 *
 * On fetch error or missing markup: navigates to the PDP.
 * After cart add succeeds: closeForCart() closes the dialog without restoring
 * focus prematurely and returns the card trigger so the cart drawer returns
 * focus to the card button when closed.
 *
 * @module component--quick-view
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { buildQuickViewUrl, createSequence } from '@ironwood/core--commerce-logic';
import { EVENTS } from '@ironwood/core--events';

const DIALOG_ID = 'quick-view-dialog';
const TITLE_ID = 'quick-view-dialog-title';

export class IronwoodQuickView extends BaseElement {
  init() {
    this._dialog = this.qs(`ironwood-dialog#${DIALOG_ID}`);
    this._body = this.qs('[data-quick-view-body]');
    this._titleEl = this.qs('[data-quick-view-heading]');
    this._seq = createSequence();
    this._controller = null;
    this._trigger = null;

    if (!this._dialog || !this._body) return;

    this.on(document, EVENTS.DIALOG_CLOSED, (e) => {
      if (e && e.detail && e.detail.id === DIALOG_ID && this._body) {
        this._pauseMedia();
        this._body.replaceChildren();
      }
    });
  }

  _pauseMedia() {
    if (!this._body) return;
    for (const video of this._body.querySelectorAll('video')) {
      if (!video.paused) video.pause();
    }
    for (const model of this._body.querySelectorAll('model-viewer')) {
      if (typeof model.pause === 'function') model.pause();
    }
    for (const iframe of this._body.querySelectorAll('iframe')) {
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
  }

  /**
   * Close quick view before opening the cart drawer so focus returns to the
   * originating product card trigger when the cart drawer closes.
   *
   * @returns {Element | null}
   */
  closeForCart() {
    const saved = this._trigger && this._trigger.isConnected ? this._trigger : null;
    this._trigger = null;
    if (this._dialog && typeof this._dialog.close === 'function') {
      this._dialog.close({ restoreFocus: false });
    }
    return saved;
  }

  async openFromTrigger(trigger, productUrl) {
    const fetchUrl = buildQuickViewUrl(productUrl);
    if (!fetchUrl) {
      window.location.assign(productUrl);
      return;
    }

    if (this._controller) {
      this._controller.abort();
    }
    const controller = new AbortController();
    this._controller = controller;
    const token = this._seq.next();
    this._trigger = trigger || null;

    let html = '';
    try {
      const response = await fetch(fetchUrl, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!response.ok) {
        if (this._seq.isCurrent(token)) {
          window.location.assign(productUrl);
        }
        return;
      }
      html = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (this._seq.isCurrent(token)) {
        window.location.assign(productUrl);
      }
      return;
    } finally {
      if (this._controller === controller) {
        this._controller = null;
      }
    }

    if (!this.isConnected || !this._seq.isCurrent(token)) return;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fetched = doc.querySelector('[data-quick-view-root]');
    if (!fetched) {
      window.location.assign(productUrl);
      return;
    }

    const qvTitle = fetched.getAttribute('data-quick-view-title') || '';
    if (this._titleEl && qvTitle) {
      this._titleEl.textContent = qvTitle;
    }

    this._body.innerHTML = fetched.outerHTML;
    if (this._body.querySelector('ironwood-product-gallery') && !customElements.get('ironwood-product-gallery')) {
      import('@ironwood/component--product-gallery').catch(() => {});
    }
    this._dialog.open(this._trigger);
  }

  disconnectedCallback() {
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-quick-view', IronwoodQuickView);

function ensureHost() {
  const existing = document.querySelector('ironwood-quick-view');
  if (existing) return existing;

  const closeLabel = (typeof window !== 'undefined' && window.themeI18n?.dialog?.close) || '';
  const host = document.createElement('ironwood-quick-view');

  const wrapper = document.createElement('ironwood-dialog');
  wrapper.id = DIALOG_ID;

  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', TITLE_ID);

  const panel = document.createElement('div');
  panel.className = 'quick-view-dialog__panel';

  const header = document.createElement('div');
  header.className = 'quick-view-dialog__header';

  const heading = document.createElement('h2');
  heading.id = TITLE_ID;
  heading.className = 'quick-view-dialog__title';
  heading.setAttribute('data-quick-view-heading', '');
  header.appendChild(heading);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'quick-view-dialog__close';
  closeBtn.setAttribute('data-dialog-close', '');
  if (closeLabel) closeBtn.setAttribute('aria-label', closeLabel);
  closeBtn.textContent = '\u00d7';
  header.appendChild(closeBtn);

  const body = document.createElement('div');
  body.setAttribute('data-quick-view-body', '');

  panel.appendChild(header);
  panel.appendChild(body);
  dialog.appendChild(panel);
  wrapper.appendChild(dialog);
  host.appendChild(wrapper);
  document.body.appendChild(host);
  return host;
}

if (typeof document !== 'undefined' && !window.__ironwoodQuickViewBound) {
  window.__ironwoodQuickViewBound = true;
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('a[data-quick-view-trigger]');
    if (!trigger) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const productUrl = trigger.getAttribute('data-quick-view-url') || trigger.getAttribute('href') || '';
    if (!buildQuickViewUrl(productUrl)) return;

    e.preventDefault();
    const host = ensureHost();
    if (host && typeof host.openFromTrigger === 'function') {
      host.openFromTrigger(trigger, productUrl);
    } else {
      window.location.assign(productUrl);
    }
  });
}
