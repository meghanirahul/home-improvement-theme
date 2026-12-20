/**
 * component--mega-menu.js — IronwoodMegaMenu
 *
 * Progressive-enhancement disclosure controller for desktop mega menus.
 * Without JS: top-level links remain normal <a href> navigation links.
 * With JS: toggle <button aria-expanded aria-controls> opens/closes panels,
 * mutually exclusive via pure helper nextMenuState() in core--ui-logic.js.
 *
 * Keyboard & dismissal:
 *   - Enter/Space on toggle button opens/closes panel.
 *   - Escape closes open panel and returns focus to its trigger button.
 *   - Click outside closes open panel.
 *   - No hover-only behaviour.
 *   - Auto-cleanup via BaseElement AbortController on section unload.
 *
 * @module component--mega-menu
 */

import { BaseElement, registerElement } from './core--base-element.js';
import { nextMenuState } from './core--ui-logic.js';

export class IronwoodMegaMenu extends BaseElement {
  init() {
    this._openIndex = -1;
    this._triggers = this.qsa('[data-mega-menu-trigger]');
    this._panels = this.qsa('[data-mega-menu-panel]');

    if (this._triggers.length === 0 || this._panels.length === 0) return;

    this.dataset.megaMenuUpgraded = '';

    // Ensure initial closed state synced with ARIA
    this._applyState(-1, false);

    // Click on trigger toggles its panel
    this._triggers.forEach((btn) => {
      const idx = Number.parseInt(btn.dataset.megaMenuTrigger, 10);
      if (!Number.isInteger(idx) || idx < 0) return;
      this.on(btn, 'click', () => {
        const next = nextMenuState(this._openIndex, 'toggle', idx);
        this._applyState(next, false);
      });
    });

    // Escape closes and returns focus to the trigger that owned the open panel
    this.on(document, 'keydown', (e) => {
      if (e.key !== 'Escape' || this._openIndex === -1) return;
      const next = nextMenuState(this._openIndex, 'escape');
      this._applyState(next, true);
    });

    // Outside click dismisses without stealing focus
    this.on(document, 'click', (e) => {
      if (this._openIndex === -1) return;
      if (this.contains(e.target)) return;
      const next = nextMenuState(this._openIndex, 'outside');
      this._applyState(next, false);
    });

    // Close when focus leaves the mega menu region (Tab out)
    this.on(this, 'focusout', (e) => {
      if (this._openIndex === -1) return;
      if (e.relatedTarget && this.contains(e.relatedTarget)) return;
      if (!e.relatedTarget) return;
      const next = nextMenuState(this._openIndex, 'close');
      this._applyState(next, false);
    });

    // Editor block select opens matching promo panel if present
    this.on(document, 'shopify:block:select', (e) => {
      const panel = e.target?.closest('[data-mega-menu-panel]');
      if (!panel || !this.contains(panel)) return;
      const idx = Number.parseInt(panel.dataset.megaMenuPanel, 10);
      if (Number.isInteger(idx) && idx >= 0) {
        this._applyState(nextMenuState(this._openIndex, 'open', idx), false);
      }
    });

    this.on(document, 'shopify:block:deselect', () => {
      if (this._openIndex !== -1) {
        this._applyState(nextMenuState(this._openIndex, 'close'), false);
      }
    });
  }

  _applyState(nextIndex, returnFocus) {
    const prevIndex = this._openIndex;
    this._openIndex = nextIndex;

    this._triggers.forEach((btn) => {
      const idx = Number.parseInt(btn.dataset.megaMenuTrigger, 10);
      const isOpen = idx === nextIndex;
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    this._panels.forEach((panel) => {
      const idx = Number.parseInt(panel.dataset.megaMenuPanel, 10);
      const isOpen = idx === nextIndex;
      panel.hidden = !isOpen;
    });

    if (returnFocus && prevIndex >= 0) {
      const prevBtn = this._triggers.find(
        (btn) => Number.parseInt(btn.dataset.megaMenuTrigger, 10) === prevIndex
      );
      if (prevBtn?.isConnected) prevBtn.focus();
    }
  }
}

registerElement('ironwood-mega-menu', IronwoodMegaMenu);
