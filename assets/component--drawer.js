/**
 * component--drawer.js — IronwoodDrawer web component.
 *
 * A slide-in drawer panel (side sheet). Traps focus, handles Escape to close,
 * manages scroll-lock, dispatches open/close events, and survives Shopify
 * Theme Editor section reloads.
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016,
 *               EVENTS.DRAWER_OPENED / DRAWER_CLOSED.
 *
 * Markup convention:
 *   <ironwood-drawer id="cart-drawer" data-drawer-side="right">
 *     <div class="drawer__inner">
 *       <button data-drawer-close>Close</button>
 *       <!-- content -->
 *     </div>
 *   </ironwood-drawer>
 *   <div data-drawer-overlay="cart-drawer"></div>
 *
 *   <!-- Trigger (anywhere on page) -->
 *   <button data-drawer-open="cart-drawer">Open Cart</button>
 *
 * @module component--drawer
 */

import { BaseElement, registerElement } from './core--base-element.js';
import { dispatch, EVENTS } from './core--events.js';
import { trapFocus } from './core--utils.js';

class IronwoodDrawer extends BaseElement {
  init() {
    this._releaseFocus = null;
    this._previousFocus = null;
    this._isOpen = false;

    // Close buttons inside drawer
    this.qsa('[data-drawer-close]').forEach((btn) => {
      this.on(btn, 'click', () => this.close());
    });

    // Overlay click closes
    if (this.id) {
      const overlay = document.querySelector(`[data-drawer-overlay="${this.id}"]`);
      if (overlay) {
        overlay.addEventListener('click', () => this.close(), { signal: this.signal });
      }
    }

    // Escape key
    this.on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && this._isOpen) this.close();
    });

    // Global triggers
    this._bindTriggers();

    // Re-bind after editor section reload
    this.on(document, 'theme:section:reinit', () => this._bindTriggers());
  }

  _bindTriggers() {
    if (!this.id) return;
    document.querySelectorAll(`[data-drawer-open="${this.id}"]`).forEach((btn) => {
      if (btn.__ironwoodDrawerBound) return;
      btn.__ironwoodDrawerBound = true;
      btn.addEventListener('click', () => this.open(), { signal: this.signal });
    });
  }

  /** Open the drawer. */
  open() {
    if (this._isOpen) return;
    this._isOpen = true;

    this._previousFocus = document.activeElement;
    this.setAttribute('open', '');
    this.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('scroll-locked');

    // Activate overlay
    if (this.id) {
      document.querySelector(`[data-drawer-overlay="${this.id}"]`)
        ?.setAttribute('data-active', '');
    }

    this._releaseFocus = trapFocus(this);

    dispatch(EVENTS.DRAWER_OPENED, { drawerId: this.id });
  }

  /** Close the drawer. */
  close() {
    if (!this._isOpen) return;
    this._isOpen = false;

    this.removeAttribute('open');
    this.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('scroll-locked');

    // Deactivate overlay
    if (this.id) {
      document.querySelector(`[data-drawer-overlay="${this.id}"]`)
        ?.removeAttribute('data-active');
    }

    this._releaseFocus?.();
    this._releaseFocus = null;

    if (this._previousFocus && typeof this._previousFocus.focus === 'function') {
      this._previousFocus.focus();
    }
    this._previousFocus = null;

    dispatch(EVENTS.DRAWER_CLOSED, { drawerId: this.id });
  }

  disconnectedCallback() {
    if (this._isOpen) {
      this._releaseFocus?.();
      document.documentElement.classList.remove('scroll-locked');
      if (this.id) {
        document.querySelector(`[data-drawer-overlay="${this.id}"]`)
          ?.removeAttribute('data-active');
      }
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-drawer', IronwoodDrawer);
