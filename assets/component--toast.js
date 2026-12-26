/**
 * component--toast.js — IronwoodToastRegion
 *
 * Manages a live-region notification area.
 *
 * Markup contract (server-rendered, starts empty / invisible):
 *   <toast-region aria-label="Notifications">
 *     <ul aria-live="polite" aria-atomic="false" aria-relevant="additions removals">
 *       <!-- toasts injected here by JS -->
 *     </ul>
 *   </toast-region>
 *
 * Public API (on the element or via document event):
 *   el.show({ message, type: 'info'|'success'|'error', timeout=5000, key })
 *   el.dismiss(id)
 *   document CustomEvent 'theme:toast' → { message, type, timeout, key }
 *
 * Locale keys (window.themeI18n.toast.*): region_label, dismiss
 *
 * Rules:
 *   - Max 3 visible at once (createToastQueue).
 *   - Error toasts persist unless explicit timeout given.
 *   - Dedupe by key: refreshes the timer.
 *   - Esc on a focused toast dismisses it.
 *   - Timer pauses on pointerenter/focusin, resumes on leave/blur (WCAG 2.2.1).
 *   - Timers cleared on disconnectedCallback.
 *   - Only the first region handles document events; second+ console.warn once.
 *   - Motion: transform/opacity; reduced-motion = none.
 *   - No auto-injected visible UI from class body.
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016, QA-008.
 *
 * Batch: 2d
 *
 * @module component--toast
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { dispatch, EVENTS } from '@ironwood/core--events';
import { createToastQueue } from '@ironwood/core--ui-logic';
import { uid } from '@ironwood/core--utils';

/** Singleton guard: only the first region handles document events. */
let _primaryRegion = null;
let _warnedMultiple = false;

/** Retrieve an i18n string. */
function t(key) {
  return (window.themeI18n && window.themeI18n.toast && window.themeI18n.toast[key]) || '';
}

export class IronwoodToastRegion extends BaseElement {
  init() {
    this.dataset.toastUpgraded = '';
    this._list = this.querySelector('[aria-live]');
    if (!this._list) {
      this._list = document.createElement('ul');
      this._list.setAttribute('aria-live', 'polite');
      this._list.setAttribute('aria-atomic', 'false');
      this._list.setAttribute('aria-relevant', 'additions removals');
      this.appendChild(this._list);
    }

    // Set aria-label from locale key (don't overwrite existing)
    if (!this.hasAttribute('aria-label')) {
      const label = t('region_label');
      if (label) this.setAttribute('aria-label', label);
    }

    this._queue  = createToastQueue({ max: 3 });
    this._timers = new Map(); // id → { timeoutId, remaining, start }
    this._items  = new Map(); // id → { el, entry }

    // Document-level event binding (only first region)
    if (!_primaryRegion) {
      _primaryRegion = this;
      document.addEventListener(
        'theme:toast',
        (e) => this.show(e.detail || {}),
        { signal: this.signal }
      );
    } else if (!_warnedMultiple) {
      _warnedMultiple = true;
      console.warn('[ironwood-toast-region] Multiple <toast-region> elements detected. Only the first handles document events.');
    }
  }

  /**
   * Show a toast notification.
   * @param {{ message: string, type?: 'info'|'success'|'error', timeout?: number, key?: string }} opts
   * @returns {string} toast id
   */
  show({ message = '', type = 'info', timeout, key } = {}) {
    // Default timeout: 5000 for info/success; persist (no timer) for error unless explicit
    const effectiveTimeout = timeout !== undefined
      ? timeout
      : (type === 'error' ? null : 5000);

    // Dedupe by key: if key exists (visible or queued), refresh timer and return existing id
    if (key !== undefined && key !== null) {
      for (const [id, item] of this._items) {
        if (item.entry.key === key) {
          this._refreshTimer(id, effectiveTimeout);
          return id;
        }
      }
    }

    const result = this._queue.add({ message, type, key });

    if (result.deduped) {
      // Key matched in queue — refresh timer if visible
      this._refreshTimer(result.id, effectiveTimeout);
      return result.id;
    }

    if (result.visible) {
      this._renderToast(result.id, { message, type, key }, effectiveTimeout);
    }
    // If queued, it will render when promoted on remove

    return result.id;
  }

  /**
   * Dismiss a toast by id.
   * @param {string} id
   */
  dismiss(id) {
    this._removeToast(id);
  }

  // ── Private ────────────────────────────────────────────────────────────────

  _renderToast(id, entry, timeout) {
    const el = document.createElement('li');
    el.className = `toast toast--${entry.type || 'info'}`;
    el.dataset.toastId = id;

    if (entry.type === 'error') {
      el.setAttribute('role', 'alert');
    }

    // Message
    const msgEl = document.createElement('p');
    msgEl.className = 'toast__message';
    msgEl.textContent = entry.message;
    el.appendChild(msgEl);

    // Dismiss button
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast__dismiss';
    btn.setAttribute('aria-label', t('dismiss') || 'Dismiss');
    btn.setAttribute('data-toast-dismiss', id);
    btn.innerHTML = '<span aria-hidden="true">×</span>';
    el.appendChild(btn);

    this._list.appendChild(el);
    this._items.set(id, { el, entry });

    // Trigger enter animation
    requestAnimationFrame(() => el.classList.add('toast--visible'));

    // Dismiss button click
    btn.addEventListener('click', () => this._removeToast(id), { signal: this.signal });

    // Esc on focused toast dismisses
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this._removeToast(id);
      }
    }, { signal: this.signal });

    // Timer pause/resume (WCAG 2.2.1)
    el.addEventListener('pointerenter', () => this._pauseTimer(id), { signal: this.signal });
    el.addEventListener('focusin',      () => this._pauseTimer(id), { signal: this.signal });
    el.addEventListener('pointerleave', () => this._resumeTimer(id), { signal: this.signal });
    el.addEventListener('focusout',     () => this._resumeTimer(id), { signal: this.signal });

    // Start timer if applicable
    if (timeout != null && timeout > 0) {
      this._startTimer(id, timeout);
    }

    dispatch(EVENTS.TOAST_SHOWN, { id, type: entry.type, key: entry.key });
  }

  _removeToast(id) {
    const item = this._items.get(id);
    if (!item) return;

    this._clearTimer(id);
    const { el, entry } = item;

    // Animate out
    el.classList.remove('toast--visible');
    el.classList.add('toast--hiding');

    // Guard: exactly one TOAST_DISMISSED per remove call (transitionend + setTimeout fallback
    // would otherwise both fire when a CSS transition is present — E5 fix).
    let _cleanupDone = false;
    let _fallbackTimer = null;
    const cleanup = () => {
      if (_cleanupDone) return;
      _cleanupDone = true;
      if (_fallbackTimer !== null) clearTimeout(_fallbackTimer);

      el.remove();
      this._items.delete(id);
      this._queue.remove(id);

      // After remove, queue auto-promotes; re-render any newly visible
      this._queue.getVisible().forEach((qEntry) => {
        if (!this._items.has(qEntry.id)) {
          this._renderToast(qEntry.id, qEntry, qEntry._timeout ?? null);
        }
      });

      dispatch(EVENTS.TOAST_DISMISSED, { id, type: entry.type, key: entry.key });
    };

    // Wait for transition or immediate if reduced motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      cleanup();
    } else {
      el.addEventListener('transitionend', cleanup, { once: true });
      // Fallback if no transition fires
      _fallbackTimer = setTimeout(cleanup, 400);
    }
  }

  _startTimer(id, duration) {
    const timeoutId = setTimeout(() => this._removeToast(id), duration);
    this._timers.set(id, { timeoutId, remaining: duration, start: Date.now() });
  }

  _clearTimer(id) {
    const timer = this._timers.get(id);
    if (timer) {
      clearTimeout(timer.timeoutId);
      this._timers.delete(id);
    }
  }

  _pauseTimer(id) {
    const timer = this._timers.get(id);
    if (!timer) return;
    clearTimeout(timer.timeoutId);
    timer.remaining = timer.remaining - (Date.now() - timer.start);
    timer.timeoutId = null;
  }

  _resumeTimer(id) {
    const timer = this._timers.get(id);
    if (!timer || timer.timeoutId !== null) return;
    if (timer.remaining > 0) {
      timer.start = Date.now();
      timer.timeoutId = setTimeout(() => this._removeToast(id), timer.remaining);
    } else {
      this._removeToast(id);
    }
  }

  _refreshTimer(id, timeout) {
    this._clearTimer(id);
    if (timeout != null && timeout > 0) {
      this._startTimer(id, timeout);
    }
  }

  disconnectedCallback() {
    // Clear all timers
    for (const [id] of this._timers) this._clearTimer(id);
    // Reset primary region if this was it
    if (_primaryRegion === this) {
      _primaryRegion = null;
      _warnedMultiple = false;
    }
    super.disconnectedCallback();
  }
}

registerElement('toast-region', IronwoodToastRegion);
