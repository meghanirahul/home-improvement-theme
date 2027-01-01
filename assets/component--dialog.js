/**
 * component--dialog.js — IronwoodDialog
 *
 * Wraps native <dialog> with Ironwood lifecycle conventions.
 * Progressive enhancement: <dialog> works without JS (browser-native).
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016,
 *               EVENTS.DIALOG_OPENED / DIALOG_CLOSED.
 *
 * Usage:
 *   <ironwood-dialog id="my-dialog">
 *     <dialog aria-labelledby="my-dialog-title">
 *       <div class="dialog__panel">
 *         <h2 id="my-dialog-title">Title</h2>
 *         <button data-dialog-close>Close</button>
 *       </div>
 *     </dialog>
 *   </ironwood-dialog>
 *   <button data-dialog-open="my-dialog">Open</button>
 *
 * Attributes:
 *   data-dismissable="false"  — disables Escape + backdrop click to close.
 *
 * States (on <ironwood-dialog>):
 *   data-state="opening | open | closing"  (absent = closed)
 *
 * @module component--dialog
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { dispatch, EVENTS } from '@ironwood/core--events';
import { lockScroll, unlockScroll } from '@ironwood/core--utils';

/** Warn once per element if accessible name is missing. */
const _warnedMissingLabel = new WeakSet();

/** Transition timeout fallback (ms added to computed duration). */
const TRANSITION_BUFFER = 50;

export class IronwoodDialog extends BaseElement {
  init() {
    this._dialog = this.qs('dialog');
    this._trigger = null;  // element that opened this dialog
    this._closing = false;

    if (!this._dialog) {
      console.warn(`[ironwood-dialog#${this.id}] No <dialog> element found inside.`);
      return;
    }

    this._checkAccessibleName();
    this.dataset.dialogUpgraded = '';

    // Close buttons inside this dialog
    this.on(this, 'click', (e) => {
      if (e.target.closest('[data-dialog-close]')) this.close(e.target);
    });

    // Backdrop: close only when pointerdown AND click both target the <dialog> itself
    this._pointerDownOnBackdrop = false;
    this.on(this._dialog, 'pointerdown', (e) => {
      this._pointerDownOnBackdrop = e.target === this._dialog;
    });
    this.on(this._dialog, 'click', (e) => {
      if (this._pointerDownOnBackdrop && e.target === this._dialog && this._isDismissable()) {
        this.close();
      }
      this._pointerDownOnBackdrop = false;
    });

    // Intercept native cancel (Escape) so we can run closing transition first
    this.on(this._dialog, 'cancel', (e) => {
      e.preventDefault();
      if (this._isDismissable()) this.close();
    });

    // Sync from native dialog close event (e.g. form[method=dialog])
    this.on(this._dialog, 'close', () => {
      if (this.isOpen && !this._closing) {
        this._finishClose();
      }
    });

    // Trigger buttons: one delegated document listener per instance (7.2 fix):
    // catches triggers inserted after connectedCallback or re-rendered by a section reload.
    this._bindDelegatedTrigger();

    // M07: swipe down on sheet header closes on phones without stealing content scroll
    this._bindSheetSwipe();
  }

  _bindSheetSwipe() {
    const headerSel = '[data-sheet-handle], .quick-view-dialog__header, .facets-drawer__header, .predictive-search__header';
    const panelSel = '.dialog__panel, .drawer__panel, .quick-view-dialog__panel, .facets-drawer__panel, .predictive-search__panel-wrap';
    let startY = null;
    let startX = null;
    let deltaY = 0;
    let activePanel = null;
    let pointerId = null;

    const reset = () => {
      if (activePanel) {
        activePanel.style.transition = '';
        activePanel.style.transform = '';
      }
      startY = null;
      startX = null;
      deltaY = 0;
      activePanel = null;
      pointerId = null;
    };

    this.on(this._dialog, 'pointerdown', (e) => {
      if (!this.isOpen || !this._isDismissable()) return;
      if (!window.matchMedia('(max-width: 749px)').matches) return;
      if (e.target.closest('button, a, input, select, textarea')) return;
      const header = e.target.closest(headerSel);
      if (!header) return;
      const panel = header.closest(panelSel);
      if (!panel) return;
      startY = e.clientY;
      startX = e.clientX;
      deltaY = 0;
      activePanel = panel;
      pointerId = e.pointerId;
      panel.style.transition = 'none';
      if (typeof header.setPointerCapture === 'function') {
        try { header.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      }
    });

    this.on(this._dialog, 'pointermove', (e) => {
      if (startY === null || e.pointerId !== pointerId || !activePanel) return;
      const dy = e.clientY - startY;
      const dx = e.clientX - startX;
      if (dy <= 0) {
        deltaY = 0;
        activePanel.style.transform = 'translateY(0)';
        return;
      }
      if (dy > Math.abs(dx) * 1.2) {
        deltaY = dy;
        activePanel.style.transform = `translateY(${Math.round(dy)}px)`;
      }
    });

    this.on(this._dialog, 'pointerup', (e) => {
      if (startY === null || e.pointerId !== pointerId) return;
      const shouldClose = deltaY > 64;
      reset();
      if (shouldClose && this._isDismissable()) this.close();
    });

    this.on(this._dialog, 'pointercancel', reset);
  }

  get isOpen() {
    return this.dataset.state === 'open' || this.dataset.state === 'opening';
  }

  _isDismissable() {
    return this.dataset.dismissable !== 'false';
  }

  _bindDelegatedTrigger() {
    if (!this.id) return;
    // Single delegated click listener on document, bound to this.signal (auto-removed on
    // disconnect). Handles triggers inserted at any time -- no per-button expando needed.
    this.on(document, 'click', (e) => {
      const trigger = e.target.closest('[data-dialog-open]');
      if (trigger && trigger.dataset.dialogOpen === this.id) {
        this.open(trigger);
      }
    });
  }

  _checkAccessibleName() {
    if (_warnedMissingLabel.has(this)) return;
    const d = this._dialog;
    const hasLabel = d.getAttribute('aria-label') ||
      (d.getAttribute('aria-labelledby') && document.getElementById(d.getAttribute('aria-labelledby')));
    if (!hasLabel) {
      console.warn(`[ironwood-dialog#${this.id}] <dialog> is missing aria-label or aria-labelledby.`);
      _warnedMissingLabel.add(this);
    }
  }

  /** @param {Element|null} [trigger] - Element that triggered open. */
  open(trigger = null) {
    if (this.isOpen) return;
    this._trigger = trigger || null;
    this.dataset.state = 'opening';

    this._dialog.showModal();
    lockScroll(this._scrollLockKey());

    // Set backdrop custom property vars on the dialog element so ::backdrop resolves them
    // (::backdrop does not inherit from :root on all browsers)
    const styles = getComputedStyle(document.documentElement);
    ['--color-overlay', '--z-modal'].forEach((v) => {
      const val = styles.getPropertyValue(v).trim();
      if (val) this._dialog.style.setProperty(v, val);
    });

    this._afterTransition(() => {
      this.dataset.state = 'open';
      dispatch(EVENTS.DIALOG_OPENED, { id: this.id, kind: 'dialog', trigger: this._trigger });
    });
  }

  close({ restoreFocus = true } = {}) {
    if (!this.isOpen || this._closing) return;
    this._closing = true;
    this._restoreFocus = restoreFocus !== false;
    this.dataset.state = 'closing';

    this._afterTransition(() => this._finishClose());
  }

  toggle(trigger = null) {
    this.isOpen ? this.close() : this.open(trigger);
  }

  _finishClose() {
    this._closing = false;
    delete this.dataset.state;

    // Native close (no-op if already closed by browser)
    if (this._dialog.open) this._dialog.close();

    unlockScroll(this._scrollLockKey());

    // Return focus unless caller hands focus off to another overlay
    if (this._restoreFocus !== false) {
      const focusTarget = (this._trigger?.isConnected ? this._trigger : null) || document.body;
      focusTarget.focus({ preventScroll: true });
    }
    this._trigger = null;
    this._restoreFocus = true;

    dispatch(EVENTS.DIALOG_CLOSED, { id: this.id, kind: 'dialog', trigger: null });
  }

  _scrollLockKey() {
    return `dialog:${this.id || this._uid()}`;
  }

  _uid() {
    if (!this.__uid) this.__uid = `d-${Math.random().toString(36).slice(2, 7)}`;
    return this.__uid;
  }

  /**
   * Run `cb` after the CSS transition on the dialog panel completes,
   * or immediately when prefers-reduced-motion or duration is 0.
   * Falls back to setTimeout if transitionend never fires.
   */
  _afterTransition(cb) {
    const panel = this.qs('.dialog__panel') || this._dialog;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { cb(); return; }

    const duration = this._maxTransitionDuration(panel);
    if (duration === 0) { cb(); return; }

    let done = false;
    const finish = () => { if (!done) { done = true; cb(); } };
    const timer = setTimeout(finish, duration + TRANSITION_BUFFER);

    panel.addEventListener('transitionend', function handler() {
      clearTimeout(timer);
      panel.removeEventListener('transitionend', handler);
      finish();
    }, { once: true });
  }

  _maxTransitionDuration(el) {
    try {
      const s = getComputedStyle(el);
      const durations = s.transitionDuration.split(',').map((d) => parseFloat(d) * 1000);
      return Math.max(0, ...durations);
    } catch (_) {
      return 0;
    }
  }

  disconnectedCallback() {
    // Release scroll lock idempotently if removed while open
    unlockScroll(this._scrollLockKey());

    super.disconnectedCallback();
  }
}

registerElement('ironwood-dialog', IronwoodDialog);
