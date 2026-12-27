/**
 * component--localization-form.js — IronwoodLocalization
 *
 * Progressive-enhancement controller for one-step country/language disclosure
 * menus rendered by snippets/localization-form.liquid.
 * Without JS: native <details>/<summary> opens and submit buttons post directly.
 * With JS:
 *   - Opening closes other open ironwood-localization disclosures and focuses
 *     the current option (aria-current="true"), else the first option.
 *   - Escape closes and returns focus to the summary.
 *   - pointerdown outside closes without stealing focus.
 *   - ArrowDown/ArrowUp/Home/End move focus among option buttons via
 *     nextOptionIndex() in core--ui-logic.js.
 *   - On submit: sets aria-busy="true" on the form, blocks duplicate submits,
 *     and disables option buttons on the next task so the clicked submitter's
 *     name/value is always included in the POST entry list.
 *   - Auto-cleanup via BaseElement AbortController on disconnect.
 *
 * @module component--localization-form
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { nextOptionIndex, clampPanelOffset, choosePlacement } from '@ironwood/core--ui-logic';

const PANEL_MARGIN_PX = 8;

export class IronwoodLocalization extends BaseElement {
  init() {
    this._details = this.qs('details');
    this._summary = this.qs('summary');
    this._panel = this.qs('.localization__panel');
    this._form = this.closest('form');
    this._options = this.qsa('[data-localization-option]');
    this._disableTimer = null;
    this._resizeAbort = null;
    this._rafId = null;

    if (!this._details || !this._summary) return;

    // Read contract attributes so placement/context stay explicitly normalized.
    this._placement = this.dataset.placement === 'top' ? 'top' : 'bottom';
    this._context = this.dataset.context === 'dark' ? 'dark' : 'light';
    this.dataset.localizationUpgraded = '';

    // Opening closes sibling disclosures, positions panel, and focuses current (or first) option.
    this.on(this._details, 'toggle', () => {
      if (!this._details.open) {
        this._stopViewportListeners();
        this._resetPanelPosition();
        return;
      }

      document.querySelectorAll('ironwood-localization details[open]').forEach((other) => {
        if (other !== this._details) other.open = false;
      });

      this._positionPanel();
      this._startViewportListeners();

      const current = this._options.find((btn) => btn.getAttribute('aria-current') === 'true');
      const target = current || this._options[0];
      if (target && !target.disabled && target.isConnected) {
        target.focus();
      }
    });

    // Escape closes and returns focus to summary.
    this.on(this, 'keydown', (e) => {
      if (e.key === 'Escape' && this._details.open) {
        e.preventDefault();
        this._details.open = false;
        if (this._summary.isConnected) this._summary.focus();
        return;
      }

      if (!this._details.open || this._options.length === 0) return;
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;

      const activeIdx = this._options.indexOf(document.activeElement);
      const startIdx = activeIdx >= 0 ? activeIdx : 0;
      const nextIdx = nextOptionIndex(this._options.length, startIdx, e.key);
      if (nextIdx >= 0 && nextIdx < this._options.length) {
        e.preventDefault();
        this._options[nextIdx].focus();
      }
    });

    // Pointerdown outside closes without stealing focus.
    this.on(document, 'pointerdown', (e) => {
      if (!this._details.open) return;
      if (this.contains(e.target)) return;
      this._details.open = false;
    });

    // Form submit: prevent double submit and disable options after entry list is built.
    if (this._form) {
      this.on(this._form, 'submit', (e) => {
        if (this._form.getAttribute('aria-busy') === 'true') {
          e.preventDefault();
          return;
        }
        this._form.setAttribute('aria-busy', 'true');
        const submitter = e.submitter || null;
        this._options.forEach((btn) => {
          if (btn !== submitter) btn.disabled = true;
        });
        if (submitter) {
          this._disableTimer = window.setTimeout(() => {
            this._disableTimer = null;
            this._options.forEach((btn) => {
              btn.disabled = true;
            });
          }, 0);
        }
      });
    }
    // Restore controls if returning via bfcache / browser Back.
    this.on(window, 'pageshow', () => {
      if (this._disableTimer !== null) {
        window.clearTimeout(this._disableTimer);
        this._disableTimer = null;
      }
      if (this._form) {
        this._form.removeAttribute('aria-busy');
      }
      this._options.forEach((btn) => {
        btn.disabled = false;
      });
    });
  }

  _resetPanelPosition() {
    if (this._panel) {
      this._panel.style.removeProperty('--panel-shift');
    }
    delete this.dataset.activePlacement;
  }

  _positionPanel() {
    if (!this._panel || !this._summary) return;

    // Reset before measuring so calculations use the natural anchored box.
    this._panel.style.setProperty('--panel-shift', '0px');
    delete this.dataset.activePlacement;

    const panelRect = this._panel.getBoundingClientRect();
    const summaryRect = this._summary.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const dir = (
      this.closest('[dir]')?.getAttribute('dir') ||
      document.documentElement.getAttribute('dir') ||
      'ltr'
    ).toLowerCase() === 'rtl' ? 'rtl' : 'ltr';

    const spaceAbove = summaryRect.top - PANEL_MARGIN_PX;
    const spaceBelow = viewportHeight - summaryRect.bottom - PANEL_MARGIN_PX;
    const activePlacement = choosePlacement(
      spaceAbove,
      spaceBelow,
      panelRect.height,
      this._placement
    );
    if (activePlacement !== this._placement) {
      this.dataset.activePlacement = activePlacement;
    }

    const shift = clampPanelOffset(
      { left: panelRect.left, width: panelRect.width },
      viewportWidth,
      PANEL_MARGIN_PX,
      dir
    );
    this._panel.style.setProperty('--panel-shift', `${shift}px`);
  }

  _startViewportListeners() {
    this._stopViewportListeners();
    this._resizeAbort = new AbortController();
    const { signal } = this._resizeAbort;

    const scheduleMeasure = () => {
      if (this._rafId !== null) return;
      this._rafId = window.requestAnimationFrame(() => {
        this._rafId = null;
        if (!this._details.open) return;
        this._positionPanel();
      });
    };

    window.addEventListener('resize', scheduleMeasure, { signal, passive: true });
    window.addEventListener('orientationchange', scheduleMeasure, { signal, passive: true });
  }

  _stopViewportListeners() {
    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._resizeAbort) {
      this._resizeAbort.abort();
      this._resizeAbort = null;
    }
  }

  disconnectedCallback() {
    this._stopViewportListeners();
    if (this._disableTimer !== null) {
      window.clearTimeout(this._disableTimer);
      this._disableTimer = null;
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-localization', IronwoodLocalization);
