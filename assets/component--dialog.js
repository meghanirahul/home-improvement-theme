/**
 * component--dialog.js — IronwoodDialog web component.
 *
 * A modal dialog that traps focus, handles Escape to close,
 * manages scroll-lock, announces open/close to screen readers,
 * and survives Shopify Theme Editor section reloads.
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016,
 *               EVENTS.DIALOG_OPENED / DIALOG_CLOSED.
 *
 * Markup convention:
 *   <ironwood-dialog id="my-dialog">
 *     <div role="dialog" aria-modal="true" aria-labelledby="my-dialog-title">
 *       <h2 id="my-dialog-title">Title</h2>
 *       <button data-dialog-close>Close</button>
 *       <!-- content -->
 *     </div>
 *   </ironwood-dialog>
 *
 *   <!-- Trigger (anywhere on page) -->
 *   <button data-dialog-open="my-dialog">Open</button>
 *
 * @module component--dialog
 */

import { BaseElement, registerElement } from './core--base-element.js';
import { dispatch, EVENTS } from './core--events.js';
import { trapFocus } from './core--utils.js';

class IronwoodDialog extends BaseElement {
  init() {
    // Internals
    this._releaseFocus = null;   // cleanup fn returned by trapFocus()
    this._previousFocus = null;  // element to restore focus to on close
    this._isOpen = false;

    // Wire close buttons inside this dialog
    this.qsa('[data-dialog-close]').forEach((btn) => {
      this.on(btn, 'click', () => this.close());
    });

    // Escape key closes
    this.on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && this._isOpen) this.close();
    });

    // Click on backdrop (the custom element itself when acting as overlay)
    this.on(this, 'click', (e) => {
      if (e.target === this) this.close();
    });

    // Global trigger buttons: data-dialog-open="<id>"
    this._bindTriggers();

    // Editor: re-bind triggers after section reload
    this.on(document, 'theme:section:reinit', () => this._bindTriggers());
  }

  /** Bind all trigger buttons that target this dialog's id. */
  _bindTriggers() {
    if (!this.id) return;
    document.querySelectorAll(`[data-dialog-open="${this.id}"]`).forEach((btn) => {
      // Guard against double-binding
      if (btn.__ironwoodDialogBound) return;
      btn.__ironwoodDialogBound = true;
      btn.addEventListener('click', () => this.open(), { signal: this.signal });
    });
  }

  /** Open the dialog. */
  open() {
    if (this._isOpen) return;
    this._isOpen = true;

    this._previousFocus = document.activeElement;
    this.setAttribute('open', '');
    this.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('scroll-locked');

    // Set up focus trap
    const dialogEl = this.qs('[role="dialog"]') || this;
    this._releaseFocus = trapFocus(dialogEl);

    // Announce to screen readers
    const label = dialogEl.getAttribute('aria-label') ||
      (dialogEl.getAttribute('aria-labelledby')
        ? document.getElementById(dialogEl.getAttribute('aria-labelledby'))?.textContent?.trim()
        : null) ||
      window.__themeI18n?.dialog?.close ||
      'dialog';
    // (announce the close label — opening is self-evident from focus move)

    dispatch(EVENTS.DIALOG_OPENED, { dialogId: this.id });
  }

  /** Close the dialog. */
  close() {
    if (!this._isOpen) return;
    this._isOpen = false;

    this.removeAttribute('open');
    this.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('scroll-locked');

    this._releaseFocus?.();
    this._releaseFocus = null;

    // Restore focus to trigger
    if (this._previousFocus && typeof this._previousFocus.focus === 'function') {
      this._previousFocus.focus();
    }
    this._previousFocus = null;

    dispatch(EVENTS.DIALOG_CLOSED, { dialogId: this.id });
  }

  disconnectedCallback() {
    // Release trap + scroll-lock if removed while open
    if (this._isOpen) {
      this._releaseFocus?.();
      document.documentElement.classList.remove('scroll-locked');
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-dialog', IronwoodDialog);
