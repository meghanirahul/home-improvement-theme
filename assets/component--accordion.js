/**
 * component--accordion.js — IronwoodAccordion
 *
 * Progressive enhancement over native <details>/<summary>.
 * Works without JS: items open/close natively.
 * With JS: adds single-open mode and a custom toggle event.
 *
 * Requirements: JS-006 – JS-008, JS-011, JS-015, JS-016.
 *
 * Usage:
 *   <ironwood-accordion [data-single-open]>
 *     <details>
 *       <summary>Question</summary>
 *       <div class="accordion__content">Answer</div>
 *     </details>
 *     <!-- repeat -->
 *   </ironwood-accordion>
 *
 * Attributes:
 *   data-single-open — closing siblings when one item opens.
 *
 * Events (on <ironwood-accordion>, bubbles):
 *   theme:accordion:toggle  — detail: { id, item, open }
 *
 * No ARIA added: <details>/<summary> carry native semantics.
 * No height animation (instant). Optional opacity on content via CSS.
 *
 * @module component--accordion
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';

/**
 * Pure helper — returns indices of items to close when item at openedIndex opens.
 *
 * @param {number}   openedIndex - Index of the newly opened item.
 * @param {boolean[]} openStates  - Current open state of each item.
 * @returns {number[]} Indices that should be closed.
 */
export function itemsToClose(openedIndex, openStates) {
  return openStates.reduce((acc, open, i) => {
    if (i !== openedIndex && open) acc.push(i);
    return acc;
  }, []);
}

class IronwoodAccordion extends BaseElement {
  init() {
    this.dataset.accordionUpgraded = '';
    this._items().forEach((details, index) => {
      this.on(details, 'toggle', () => this._onToggle(details, index));
    });

    // A2: select-before-upgrade — if a details descendant already has data-block-selected
    // (set by core--editor.js on load:true events before this component upgraded),
    // open it now so the editor selection is reflected after upgrade.
    const preSelected = this.querySelector('details[data-block-selected]');
    if (preSelected) {
      preSelected.__accordionWasOpen = preSelected.open;
      preSelected.open = true;
    }

    // Editor block select: open owning <details> if bridge provides blockId
    this.on(document, 'shopify:block:select', (e) => {
      const blockEl = e.target?.closest('details');
      if (blockEl && this.contains(blockEl)) {
        blockEl.__accordionWasOpen = blockEl.open;
        blockEl.open = true;
      }
    });
    this.on(document, 'shopify:block:deselect', (e) => {
      const blockEl = e.target?.closest('details');
      if (blockEl && this.contains(blockEl)) {
        blockEl.open = blockEl.__accordionWasOpen ?? false;
      }
    });
  }

  _items() {
    return this.qsa(':scope > details');
  }

  _onToggle(details, index) {
    if (details.open && this.hasAttribute('data-single-open')) {
      // Close siblings
      const items = this._items();
      const openStates = items.map((d) => d.open);
      itemsToClose(index, openStates).forEach((i) => {
        items[i].open = false;
      });
    }

    this.dispatchEvent(
      new CustomEvent('theme:accordion:toggle', {
        bubbles: true,
        cancelable: false,
        detail: { id: this.id, item: details, open: details.open },
      })
    );
  }
}

registerElement('ironwood-accordion', IronwoodAccordion);
