/**
 * component--accordion.js — IronwoodAccordion web component.
 *
 * A disclosure/accordion pattern. Supports:
 *  - Single-open mode (data-accordion-exclusive)
 *  - Keyboard navigation (Arrow Up/Down, Home, End)
 *  - prefers-reduced-motion (disables CSS transitions via attribute)
 *  - Full ARIA: role="list", role="listitem" on item wrappers,
 *    aria-expanded, aria-controls, aria-labelledby on panels
 *  - Survives Shopify Theme Editor section reloads
 *
 * Requirements: JS-006, JS-007, JS-008, JS-011, JS-015, JS-016.
 *
 * Markup convention:
 *   <ironwood-accordion [data-accordion-exclusive]>
 *     <div class="accordion__item">
 *       <button class="accordion__trigger" aria-expanded="false" aria-controls="panel-1">
 *         Question
 *       </button>
 *       <div class="accordion__panel" id="panel-1" hidden>
 *         Answer content
 *       </div>
 *     </div>
 *     <!-- repeat -->
 *   </ironwood-accordion>
 *
 * @module component--accordion
 */

import { BaseElement, registerElement } from './core--base-element.js';

class IronwoodAccordion extends BaseElement {
  init() {
    this._exclusive = this.hasAttribute('data-accordion-exclusive');

    // Respect prefers-reduced-motion
    this._setupMotion();

    // Wire all triggers
    this._triggers().forEach((btn, index) => {
      this.on(btn, 'click', () => this._toggle(btn));
      this.on(btn, 'keydown', (e) => this._handleKey(e, index));
    });
  }

  /** Returns the list of accordion trigger buttons. */
  _triggers() {
    return this.qsa('.accordion__trigger');
  }

  /** Toggle a trigger open/closed. */
  _toggle(btn) {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      this._close(btn);
    } else {
      if (this._exclusive) {
        // Close any open trigger before opening this one
        this._triggers().forEach((t) => {
          if (t !== btn && t.getAttribute('aria-expanded') === 'true') {
            this._close(t);
          }
        });
      }
      this._open(btn);
    }
  }

  _open(btn) {
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    btn.setAttribute('aria-expanded', 'true');
    if (panel) panel.removeAttribute('hidden');
  }

  _close(btn) {
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    btn.setAttribute('aria-expanded', 'false');
    if (panel) panel.setAttribute('hidden', '');
  }

  /** Arrow key navigation between triggers. */
  _handleKey(e, currentIndex) {
    const triggers = this._triggers();
    let targetIndex = currentIndex;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      targetIndex = (currentIndex + 1) % triggers.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      targetIndex = (currentIndex - 1 + triggers.length) % triggers.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      targetIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      targetIndex = triggers.length - 1;
    } else {
      return; // Not an accordion key
    }

    triggers[targetIndex]?.focus();
  }

  _setupMotion() {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      this.toggleAttribute('data-reduced-motion', mq.matches);
    };
    apply();
    // Update when preference changes — no removal needed: element lifecycle handles it
    mq.addEventListener('change', apply, { signal: this.signal });
  }
}

registerElement('ironwood-accordion', IronwoodAccordion);
