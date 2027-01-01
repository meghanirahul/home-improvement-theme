/**
 * component--sticky-atc.js -- IronwoodStickyAtc
 *
 * Mirrors the main product title, price, and add-to-cart button when the main
 * submit button scrolls above the viewport. Never renders a second <form>;
 * clicking the sticky button calls mainForm.requestSubmit().
 *
 * Sets `inert` when hidden, hides while any drawer or dialog is open, and
 * applies scroll-padding-bottom to <html> while visible so focused controls
 * are never obscured.
 *
 * @module component--sticky-atc
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { EVENTS } from '@ironwood/core--events';
import { shouldShowStickyAtc } from '@ironwood/core--ui-logic';

export class IronwoodStickyAtc extends BaseElement {
  init() {
    this._sectionId = this.getAttribute('data-section-id') || '';
    this._stickyPrice = this.qs('[data-sticky-price]');
    this._stickyBtn = this.qs('[data-sticky-submit]');
    this._mainRoot = document.getElementById(`${this._sectionId}-root`) || this.closest('section');
    this._mainForm = this._findMainForm();
    this._mainBtn = this._findMainButton();
    this._mainPrice = this._mainRoot ? this._mainRoot.querySelector('[data-product-price]') : null;
    this._lastEntry = null;
    this._openOverlays = 0;
    this._footerVisible = false;
    this._savedScrollPadding = null;
    this._isVisible = false;
    this._observer = null;
    this._footerObserver = null;
    this._mutationObserver = null;

    this._setVisible(false);

    if (!this._mainForm || !this._mainBtn || !this._stickyBtn) return;

    this._syncFromMain();

    this.on(this._stickyBtn, 'click', () => {
      if (this._stickyBtn.disabled || !this._mainForm) return;
      if (typeof this._mainForm.requestSubmit === 'function') {
        this._mainForm.requestSubmit();
      } else if (this._mainBtn) {
        this._mainBtn.click();
      }
    });

    this.on(document, EVENTS.DRAWER_OPENED, () => {
      this._openOverlays += 1;
      this._updateVisibility();
    });
    this.on(document, EVENTS.DRAWER_CLOSED, () => {
      this._openOverlays = Math.max(0, this._openOverlays - 1);
      this._updateVisibility();
    });
    this.on(document, EVENTS.DIALOG_OPENED, () => {
      this._openOverlays += 1;
      this._updateVisibility();
    });
    this.on(document, EVENTS.DIALOG_CLOSED, () => {
      this._openOverlays = Math.max(0, this._openOverlays - 1);
      this._updateVisibility();
    });
    this.on(document, EVENTS.VARIANT_CHANGED, (e) => {
      const detail = e.detail || {};
      if (this._sectionId && detail.sectionId && String(detail.sectionId) !== this._sectionId) {
        return;
      }
      this._syncFromMain();
    });

    if (typeof IntersectionObserver === 'function') {
      this._observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          this._lastEntry = {
            targetBottom: entry.boundingClientRect.bottom,
            isIntersecting: entry.isIntersecting,
          };
          this._updateVisibility();
        },
        { threshold: 0 }
      );
      this._observer.observe(this._mainBtn);
    }

    const footerEl = document.querySelector('footer, .footer');
    if (footerEl && typeof IntersectionObserver === 'function') {
      this._footerObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          this._footerVisible = Boolean(entry.isIntersecting);
          this._updateVisibility();
        },
        { threshold: 0 }
      );
      this._footerObserver.observe(footerEl);
    }

    if (typeof MutationObserver === 'function') {
      this._mutationObserver = new MutationObserver(() => this._syncFromMain());
      this._mutationObserver.observe(this._mainBtn, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
      if (this._mainPrice) {
        this._mutationObserver.observe(this._mainPrice, {
          attributes: true,
          childList: true,
          characterData: true,
          subtree: true,
        });
      }
    }
  }

  _findMainForm() {
    if (!this._mainRoot) return null;
    return this._mainRoot.querySelector('ironwood-product-form form') ||
      this._mainRoot.querySelector('form[action*="/cart/add"]');
  }

  _findMainButton() {
    if (!this._mainForm) return null;
    return this._mainForm.querySelector('button[type="submit"][name="add"], button[type="submit"]');
  }

  _isOverlayOpen() {
    return this._openOverlays > 0 || Boolean(document.querySelector('dialog[open]'));
  }

  _syncFromMain() {
    if (this._stickyBtn && this._mainBtn) {
      this._stickyBtn.disabled = Boolean(this._mainBtn.disabled);
      const label = (this._mainBtn.textContent || '').trim();
      if (label) this._stickyBtn.textContent = label;
    }
    if (this._stickyPrice && this._mainPrice) {
      this._stickyPrice.hidden = Boolean(this._mainPrice.hidden);
      this._stickyPrice.innerHTML = this._mainPrice.innerHTML;
    }
  }

  _updateVisibility() {
    const show = shouldShowStickyAtc({
      targetBottom: this._lastEntry ? this._lastEntry.targetBottom : NaN,
      isIntersecting: this._lastEntry ? this._lastEntry.isIntersecting : true,
      overlayOpen: this._isOverlayOpen() || this._footerVisible,
    });
    this._setVisible(show);
  }

  _applyScrollPadding(visible) {
    const root = document.documentElement;
    if (!root) return;
    if (visible) {
      if (this._savedScrollPadding === null) {
        this._savedScrollPadding = root.style.scrollPaddingBottom;
      }
      const height = Math.ceil(this.getBoundingClientRect().height);
      if (height > 0) {
        root.style.scrollPaddingBottom = `${height}px`;
      }
    } else if (this._savedScrollPadding !== null) {
      root.style.scrollPaddingBottom = this._savedScrollPadding;
      this._savedScrollPadding = null;
    }
  }

  _setVisible(visible) {
    if (visible === this._isVisible && this.hasAttribute('data-sticky-visible') === visible) {
      return;
    }
    this._isVisible = visible;
    if (visible) {
      this._syncFromMain();
      this.setAttribute('data-sticky-visible', '');
      this.removeAttribute('inert');
      this._applyScrollPadding(true);
    } else {
      this.removeAttribute('data-sticky-visible');
      this.setAttribute('inert', '');
      this._applyScrollPadding(false);
    }
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
    if (this._footerObserver) {
      this._footerObserver.disconnect();
      this._footerObserver = null;
    }
    if (this._mutationObserver) {
      this._mutationObserver.disconnect();
      this._mutationObserver = null;
    }
    this._applyScrollPadding(false);
    super.disconnectedCallback();
  }
}

registerElement('ironwood-sticky-atc', IronwoodStickyAtc);
