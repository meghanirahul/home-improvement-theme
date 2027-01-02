/**
 * component--product-tabs.js -- IronwoodProductTabs (N03)
 * Real collection <a> links work without JS. With JS, tabs switch panels and
 * hydrate non-initial tab contents on demand from <template data-tab-template>.
 * Supports keyboard arrow keys (LTR/RTL aware), Home, and End.
 * @module component--product-tabs
 */
import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { normalizeArrowKey } from '@ironwood/core--ui-logic';

export class IronwoodProductTabs extends BaseElement {
  init() {
    this._tabs = this.qsa('[data-tab-trigger]');
    this._panels = this.qsa('[data-tab-panel]');
    if (this._tabs.length === 0) return;

    this.on(this, 'click', (e) => {
      const tab = e.target.closest('[data-tab-trigger]');
      if (!tab || !this.contains(tab)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      this._activate(tab.getAttribute('data-tab-trigger'));
    });

    this.on(this, 'keydown', (e) => {
      const tab = e.target.closest('[data-tab-trigger]');
      if (!tab || !this.contains(tab)) return;
      const idx = this._tabs.indexOf(tab);
      if (idx < 0) return;
      const dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
      const key = normalizeArrowKey(e.key, dir);
      let next = -1;
      if (key === 'ArrowRight') next = (idx + 1) % this._tabs.length;
      else if (key === 'ArrowLeft') next = (idx - 1 + this._tabs.length) % this._tabs.length;
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = this._tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        const target = this._tabs[next];
        this._activate(target.getAttribute('data-tab-trigger'));
        target.focus();
      }
    });

    this.on(document, 'shopify:block:select', (e) => {
      const tab = e.target?.closest?.('[data-tab-trigger]');
      if (!tab || !this.contains(tab)) return;
      this._activate(tab.getAttribute('data-tab-trigger'));
    });
  }

  _activate(tabId) {
    for (const tab of this._tabs) {
      const active = tab.getAttribute('data-tab-trigger') === tabId;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    }
    for (const panel of this._panels) {
      const active = panel.getAttribute('data-tab-panel') === tabId;
      if (active) {
        const tpl = panel.querySelector('template[data-tab-template]');
        if (tpl) {
          panel.appendChild(tpl.content.cloneNode(true));
          tpl.remove();
        }
      }
      panel.hidden = !active;
    }
  }
}

registerElement('ironwood-product-tabs', IronwoodProductTabs);
