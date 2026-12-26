/**
 * component--tabs.js — IronwoodTabs
 *
 * Server-rendered panels are all visible without JS (each has its own heading).
 * JS upgrade: tablist + ARIA roles + roving tabindex + keyboard navigation.
 *
 * Requirements: JS-006 – JS-008, JS-011, JS-015, JS-016.
 *
 * Usage (server markup — all panels visible without JS):
 *   <ironwood-tabs id="product-tabs" data-activation="automatic">
 *     <div class="tabs__list" aria-label="{{ 'js.tabs.label' | t }}">
 *       <!-- JS will add role="tablist"; tabs rendered as <button> -->
 *       <button data-tab-target="panel-a">Tab A</button>
 *       <button data-tab-target="panel-b">Tab B</button>
 *     </div>
 *     <!-- Each panel has its own heading (visible without JS) -->
 *     <div id="panel-a" class="tabs__panel">
 *       <h3 class="tabs__panel-heading">Tab A</h3>
 *       <!-- content -->
 *     </div>
 *     <div id="panel-b" class="tabs__panel">
 *       <h3 class="tabs__panel-heading">Tab B</h3>
 *       <!-- content -->
 *     </div>
 *   </ironwood-tabs>
 *
 * Attributes:
 *   data-activation="manual"   — Enter/Space activates; default is automatic.
 *   data-orientation="vertical" — Up/Down keys; flips on RTL.
 *
 * Events (bubbles on <ironwood-tabs>):
 *   theme:tabs:change — detail: { id, index, tab, panel }
 *
 * @module component--tabs
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { firstSelectedIndex } from '@ironwood/core--ui-logic';

/**
 * Pure helper — returns next roving tab index.
 *
 * @param {number}  current     - Current active index.
 * @param {string}  key         - Keyboard key (ArrowLeft/Right/Up/Down/Home/End).
 * @param {object}  opts
 * @param {number}  opts.length      - Total number of tabs.
 * @param {string}  [opts.orientation='horizontal'] - 'horizontal' | 'vertical'.
 * @param {boolean} [opts.rtl=false]       - True when dir=rtl.
 * @param {boolean[]} [opts.disabled=[]]   - Disabled state per tab.
 * @param {boolean} [opts.loop=true]       - Wrap around at ends.
 * @returns {number} New index, or -1 if length is 0.
 */
export function nextRovingIndex(current, key, opts = {}) {
  const { length, orientation = 'horizontal', rtl = false, disabled = [], loop = true } = opts;
  if (length === 0) return -1;

  const isHorizontal = orientation !== 'vertical';
  const isVertical = !isHorizontal;

  // Map keys to logical direction (+1 / -1)
  let delta = 0;
  if (key === 'Home') return _firstEnabled(0, length, disabled);
  if (key === 'End')  return _firstEnabled(length - 1, length, disabled, -1);

  if (isHorizontal) {
    if (key === 'ArrowRight') delta = rtl ? -1 : +1;
    else if (key === 'ArrowLeft') delta = rtl ? +1 : -1;
    // Up/Down ignored in horizontal
  }
  if (isVertical) {
    if (key === 'ArrowDown') delta = +1;
    else if (key === 'ArrowUp') delta = -1;
    // Left/Right ignored in vertical
  }
  if (delta === 0) return current; // key not applicable

  return _walk(current, delta, length, disabled, loop);
}

function _walk(start, delta, length, disabled, loop) {
  let idx = start;
  for (let i = 0; i < length; i++) {
    idx += delta;
    if (loop) {
      idx = ((idx % length) + length) % length;
    } else {
      idx = Math.max(0, Math.min(length - 1, idx));
    }
    if (!disabled[idx]) return idx;
    if (!loop && idx === 0 && delta < 0) break;
    if (!loop && idx === length - 1 && delta > 0) break;
  }
  return start; // no non-disabled tab found
}

function _firstEnabled(start, length, disabled, delta = +1) {
  let idx = start;
  for (let i = 0; i < length; i++) {
    if (!disabled[idx]) return idx;
    idx += delta;
  }
  return start;
}

class IronwoodTabs extends BaseElement {
  init() {
    this._listEl = this.qs('.tabs__list');
    if (!this._listEl) return;
    this.dataset.tabsUpgraded = '';

    this._manual = this.dataset.activation === 'manual';
    this._orientation = this.dataset.orientation || 'horizontal';
    this._rtl = document.documentElement.dir === 'rtl';

    // Upgrade: add ARIA roles to list
    this._listEl.setAttribute('role', 'tablist');
    if (this._orientation === 'vertical') {
      this._listEl.setAttribute('aria-orientation', 'vertical');
    }

    // Show tablist (hidden without JS so server-rendered panels show)
    this._listEl.hidden = false;

    // Collect tabs and panels
    this._tabEls = this.qsa('[data-tab-target]', this._listEl);
    if (this._tabEls.length === 0) return;

    this._panelEls = this._tabEls.map((t) =>
      document.getElementById(t.dataset.tabTarget)
    ).filter(Boolean);

    // Wire ARIA and IDs
    this._tabEls.forEach((tab, i) => {
      const panelId = tab.dataset.tabTarget;
      const id = tab.id || `${this.id || 'tabs'}-tab-${i}`;
      tab.id = id;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panelId);

      const panel = this._panelEls[i];
      if (panel) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', id);
        // Visually hide panel headings (they're for no-JS only)
        panel.querySelectorAll('.tabs__panel-heading').forEach((h) => {
          h.classList.add('visually-hidden');
        });
      }
    });

    // Find initial active tab
    const initialIdx = this._tabEls.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    this._activeIdx = initialIdx >= 0 ? initialIdx : 0;
    this._applyActive(this._activeIdx, false); // no event on init

    // A2: select-before-upgrade — if a panel already has data-block-selected
    // (set by core--editor.js on load:true events before this component upgraded),
    // activate that panel now so the editor selection is reflected after upgrade.
    const preSelectedIdx = firstSelectedIndex(
      this._panelEls.map((p) => p?.hasAttribute('data-block-selected') ?? false)
    );
    if (preSelectedIdx >= 0) {
      this._applyActive(preSelectedIdx, false);
    }

    // Keyboard + click
    this._tabEls.forEach((tab, i) => {
      this.on(tab, 'click', () => this._activate(i));
      this.on(tab, 'keydown', (e) => this._handleKey(e, i));
    });

    // Editor block select: activate tab matching selected block
    this.on(document, 'shopify:block:select', (e) => {
      const blockEl = e.target;
      const panelIdx = this._panelEls.findIndex((p) => p?.contains(blockEl));
      if (panelIdx >= 0) this._activate(panelIdx);
    });
  }

  _disabled(i) {
    return this._tabEls[i]?.hasAttribute('disabled') || false;
  }

  _disabledArray() {
    return this._tabEls.map((_, i) => this._disabled(i));
  }

  _activate(index, dispatchEvent = true) {
    if (this._disabled(index)) return;
    this._applyActive(index, dispatchEvent);
  }

  _applyActive(index, dispatchEvent = true) {
    this._activeIdx = index;
    this._tabEls.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });
    this._panelEls.forEach((panel, i) => {
      if (!panel) return;
      if (i === index) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
    });

    if (dispatchEvent) {
      this.dispatchEvent(new CustomEvent('theme:tabs:change', {
        bubbles: true,
        cancelable: false,
        detail: {
          id: this.id,
          index,
          tab: this._tabEls[index],
          panel: this._panelEls[index],
        },
      }));
    }
  }

  _handleKey(e, currentIdx) {
    const next = nextRovingIndex(currentIdx, e.key, {
      length: this._tabEls.length,
      orientation: this._orientation,
      rtl: this._rtl,
      disabled: this._disabledArray(),
      loop: true,
    });

    if (next === currentIdx && e.key !== 'Enter' && e.key !== ' ') return;

    if (e.key === 'Home' || e.key === 'End' ||
        e.key === 'ArrowLeft' || e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (this._manual) {
        // Focus only — activation on Enter/Space
        this._tabEls[next]?.focus();
      } else {
        this._activate(next);
        this._tabEls[next]?.focus();
      }
    } else if (this._manual && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this._activate(currentIdx);
    }
  }
}

registerElement('ironwood-tabs', IronwoodTabs);
