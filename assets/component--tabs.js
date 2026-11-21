/**
 * component--tabs.js — IronwoodTabs web component.
 *
 * A ARIA tabs pattern. Supports:
 *  - Arrow Left/Right navigation between tabs
 *  - Home / End keys
 *  - Automatic panel show/hide with aria-selected + aria-hidden
 *  - prefers-reduced-motion (disables CSS transitions via attribute)
 *  - Survives Shopify Theme Editor section reloads
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016.
 *
 * Markup convention:
 *   <ironwood-tabs>
 *     <div role="tablist" aria-label="{{ 'js.tabs.label' | t }}">
 *       <button role="tab" aria-selected="true"  aria-controls="panel-a" id="tab-a">Tab A</button>
 *       <button role="tab" aria-selected="false" aria-controls="panel-b" id="tab-b" tabindex="-1">Tab B</button>
 *     </div>
 *     <div id="panel-a" role="tabpanel" aria-labelledby="tab-a">...</div>
 *     <div id="panel-b" role="tabpanel" aria-labelledby="tab-b" hidden>...</div>
 *   </ironwood-tabs>
 *
 * @module component--tabs
 */

import { BaseElement, registerElement } from './core--base-element.js';

class IronwoodTabs extends BaseElement {
  init() {
    this._setupMotion();

    this._tabs().forEach((tab, index) => {
      this.on(tab, 'click', () => this._activate(tab));
      this.on(tab, 'keydown', (e) => this._handleKey(e, index));
    });
  }

  /** Returns all tab buttons within the tablist. */
  _tabs() {
    return this.qsa('[role="tablist"] [role="tab"]');
  }

  /** Activate a tab and show its panel. */
  _activate(selectedTab) {
    const tabs = this._tabs();
    tabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');

      const panelId = tab.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) {
        if (isSelected) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      }
    });

    selectedTab.focus();
  }

  /** Arrow key navigation between tabs. */
  _handleKey(e, currentIndex) {
    const tabs = this._tabs();
    let targetIndex = currentIndex;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetIndex = (currentIndex + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      targetIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      targetIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      targetIndex = tabs.length - 1;
    } else {
      return;
    }

    this._activate(tabs[targetIndex]);
  }

  _setupMotion() {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      this.toggleAttribute('data-reduced-motion', mq.matches);
    };
    apply();
    mq.addEventListener('change', apply, { signal: this.signal });
  }
}

registerElement('ironwood-tabs', IronwoodTabs);
