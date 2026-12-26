/**
 * component--mega-menu.js — IronwoodMegaMenu
 *
 * Progressive-enhancement disclosure controller for desktop mega menus.
 * Without JS: top-level links remain normal <a href> navigation links.
 * With JS: toggle <button aria-expanded aria-controls> opens/closes panels,
 * mutually exclusive via pure helper nextMenuState() in core--ui-logic.js.
 *
 * Sidebar layout (data-mega-layout="sidebar") adds rail/pane switching via
 * nextMegaPanel() in core--ui-logic.js:
 *   - 90ms hover-intent on rail pointerenter (cancelled on rail/panel leave).
 *   - focusin on rail link activates its pane.
 *   - Keyboard: ArrowDown/ArrowUp/Home/End on rail, ArrowRight into pane,
 *     ArrowLeft back to rail. Roving tabindex set only after upgrade.
 *   - Touch: first tap on inactive rail link activates its pane; second tap navigates.
 *   - Escape closes open panel and returns focus to its trigger button.
 *   - Auto-cleanup via BaseElement AbortController and timer clearing on disconnect.
 *
 * @module component--mega-menu
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { nextMenuState, nextMegaPanel, normalizeArrowKey } from '@ironwood/core--ui-logic';

const HOVER_INTENT_MS = 90;

export class IronwoodMegaMenu extends BaseElement {
  init() {
    this._openIndex = -1;
    this._hoverTimers = new Map();
    this._sidebarControllers = new Map();
    this._triggers = this.qsa('[data-mega-menu-trigger]');
    this._panels = this.qsa('[data-mega-menu-panel]');

    if (this._triggers.length === 0 || this._panels.length === 0) return;

    this.dataset.megaMenuUpgraded = '';

    // Initialize sidebar controllers (promos need no JS)
    this._panels.forEach((panel) => {
      const idx = Number.parseInt(panel.dataset.megaMenuPanel, 10);
      if (!Number.isInteger(idx) || idx < 0) return;
      if (panel.dataset.megaLayout !== 'sidebar') return;
      this._initSidebar(panel, idx);
    });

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

  disconnectedCallback() {
    this._clearHoverTimers();
    super.disconnectedCallback();
  }

  _initSidebar(panel, panelIdx) {
    const railLinks = Array.from(panel.querySelectorAll('[data-mega-rail]'));
    const panes = Array.from(panel.querySelectorAll('[data-mega-pane]'));
    if (railLinks.length === 0 || panes.length === 0) return;

    const ctrl = {
      panelIdx,
      railLinks,
      panes,
      state: { count: railLinks.length, active: 0, zone: 'rail' },
      lastPointerType: new Map(),
    };
    this._sidebarControllers.set(panelIdx, ctrl);

    // Sync initial roving tabindex and active/hidden states after upgrade
    this._applySidebarResult(ctrl, { active: 0, zone: 'rail', focus: null, tabbable: 0 });

    const cancelPanelTimer = () => this._clearHoverTimer(panelIdx);
    const railList = railLinks[0].closest('ul') || panel;
    this.on(railList, 'pointerleave', cancelPanelTimer);
    this.on(panel, 'pointerleave', cancelPanelTimer);

    railLinks.forEach((link) => {
      const idx = Number.parseInt(link.dataset.megaRail, 10);
      if (!Number.isInteger(idx) || idx < 0) return;

      this.on(link, 'pointerdown', (e) => {
        ctrl.lastPointerType.set(idx, e.pointerType || 'mouse');
      });

      this.on(link, 'pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        this._clearHoverTimer(panelIdx);
        const timer = window.setTimeout(() => {
          this._hoverTimers.delete(panelIdx);
          const result = nextMegaPanel(ctrl.state, { type: 'hover', index: idx });
          this._applySidebarResult(ctrl, result);
        }, HOVER_INTENT_MS);
        this._hoverTimers.set(panelIdx, timer);
      });

      this.on(link, 'focusin', () => {
        this._clearHoverTimer(panelIdx);
        const result = nextMegaPanel(ctrl.state, { type: 'focus', index: idx });
        this._applySidebarResult(ctrl, result);
      });

      this.on(link, 'click', (e) => {
        const isTouch = ctrl.lastPointerType.get(idx) === 'touch';
        ctrl.lastPointerType.delete(idx);
        if (isTouch && ctrl.state.active !== idx) {
          e.preventDefault();
          const result = nextMegaPanel(ctrl.state, { type: 'focus', index: idx });
          this._applySidebarResult(ctrl, result);
        }
      });

      this.on(link, 'keydown', (e) => {
        const key = normalizeArrowKey(e.key, getComputedStyle(this).direction);
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'ArrowRight'].includes(key)) return;
        ctrl.state.zone = 'rail';
        const result = nextMegaPanel(ctrl.state, { type: 'key', key });
        if (result.focus !== null) {
          e.preventDefault();
          this._applySidebarResult(ctrl, result);
        }
      });
    });

    panes.forEach((pane) => {
      this.on(pane, 'focusin', () => {
        ctrl.state.zone = 'pane';
      });

      this.on(pane, 'keydown', (e) => {
        const key = normalizeArrowKey(e.key, getComputedStyle(this).direction);
        if (key !== 'ArrowLeft') return;
        ctrl.state.zone = 'pane';
        const result = nextMegaPanel(ctrl.state, { type: 'key', key });
        if (result.focus !== null) {
          e.preventDefault();
          this._applySidebarResult(ctrl, result);
        }
      });
    });
  }

  _applySidebarResult(ctrl, result) {
    ctrl.state = {
      count: ctrl.railLinks.length,
      active: result.active,
      zone: result.zone,
    };

    ctrl.railLinks.forEach((link) => {
      const idx = Number.parseInt(link.dataset.megaRail, 10);
      const isActive = idx === result.active;
      if (isActive) {
        link.dataset.active = 'true';
      } else {
        delete link.dataset.active;
      }
      link.setAttribute('tabindex', idx === result.tabbable ? '0' : '-1');
    });

    ctrl.panes.forEach((pane) => {
      const idx = Number.parseInt(pane.dataset.megaPane, 10);
      pane.hidden = idx !== result.active;
    });

    if (result.focus === 'rail') {
      const target = ctrl.railLinks.find(
        (link) => Number.parseInt(link.dataset.megaRail, 10) === result.active
      );
      if (target?.isConnected) target.focus();
    } else if (result.focus === 'pane') {
      const activePane = ctrl.panes.find(
        (pane) => Number.parseInt(pane.dataset.megaPane, 10) === result.active
      );
      const firstFocusable = activePane?.querySelector(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (firstFocusable?.isConnected) firstFocusable.focus();
    }
  }

  _clearHoverTimer(panelIdx) {
    const timer = this._hoverTimers?.get(panelIdx);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      this._hoverTimers.delete(panelIdx);
    }
  }

  _clearHoverTimers() {
    if (!this._hoverTimers) return;
    this._hoverTimers.forEach((timer) => window.clearTimeout(timer));
    this._hoverTimers.clear();
  }

  _applyState(nextIndex, returnFocus) {
    const prevIndex = this._openIndex;
    this._openIndex = nextIndex;

    if (nextIndex !== prevIndex) {
      this._clearHoverTimers();
    }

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

    // Reset sidebar panel to index 0 when newly opened
    if (nextIndex >= 0 && nextIndex !== prevIndex) {
      const ctrl = this._sidebarControllers.get(nextIndex);
      if (ctrl) {
        this._applySidebarResult(ctrl, nextMegaPanel(ctrl.state, { type: 'open' }));
      }
    }

    if (returnFocus && prevIndex >= 0) {
      const prevBtn = this._triggers.find(
        (btn) => Number.parseInt(btn.dataset.megaMenuTrigger, 10) === prevIndex
      );
      if (prevBtn?.isConnected) prevBtn.focus();
    }
  }
}

registerElement('ironwood-mega-menu', IronwoodMegaMenu);
