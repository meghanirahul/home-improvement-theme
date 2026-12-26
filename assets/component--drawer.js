/**
 * component--drawer.js — IronwoodDrawer
 *
 * Extends IronwoodDialog for a slide-in drawer (side sheet).
 * Inherits all dialog behaviour: focus management, scroll-lock,
 * dismissable, Escape, backdrop, transition, editor events.
 *
 * Requirements: JS-006 – JS-008, JS-011, JS-015, JS-016,
 *               EVENTS.DRAWER_OPENED / DRAWER_CLOSED.
 *
 * Usage:
 *   <ironwood-drawer id="cart-drawer" data-side="end">
 *     <dialog aria-labelledby="cart-drawer-title">
 *       <div class="drawer__panel">
 *         <h2 id="cart-drawer-title">Cart</h2>
 *         <button data-dialog-close>Close</button>
 *         <!-- content -->
 *       </div>
 *     </dialog>
 *   </ironwood-drawer>
 *   <button data-dialog-open="cart-drawer">Open Cart</button>
 *
 * Attributes (on <ironwood-drawer>):
 *   data-side="start|end|bottom"  — logical side. Default: end (inline-end).
 *   data-drawer-size              — sets --drawer-size CSS var (default: 24rem).
 *   data-dismissable="false"      — inherited: disables Escape + backdrop.
 *
 * @module component--drawer
 */

import { IronwoodDialog } from '@ironwood/component--dialog';
import { registerElement } from '@ironwood/core--base-element';
import { dispatch, EVENTS } from '@ironwood/core--events';

class IronwoodDrawer extends IronwoodDialog {
  init() {
    super.init();
    this.dataset.drawerUpgraded = '';
    // Apply drawer size var if data-drawer-size attribute present
    const size = this.dataset.drawerSize;
    if (size) this.style.setProperty('--drawer-size', size);
  }

  // Override open/close to dispatch drawer-specific events
  open(trigger = null) {
    super.open(trigger);
    // Drawer event dispatched after dialog event (on next tick to preserve order)
    requestAnimationFrame(() => {
      dispatch(EVENTS.DRAWER_OPENED, { id: this.id, kind: 'drawer', trigger });
    });
  }

  close() {
    super.close();
    requestAnimationFrame(() => {
      dispatch(EVENTS.DRAWER_CLOSED, { id: this.id, kind: 'drawer', trigger: null });
    });
  }
}

// Named export so component--dialog.js can remain the base import
export { IronwoodDrawer };
registerElement('ironwood-drawer', IronwoodDrawer);
