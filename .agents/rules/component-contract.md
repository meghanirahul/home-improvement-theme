---
description: "model_decision: enforce markup contract, attribute registry, pure-logic-first, and ledger staleness rule for Web Components."
---
# Component Contract

Markup contract source: `docs/WEB-COMPONENTS.md` (selectors, attributes, slot structure).
Any attribute a component reads MUST be listed in that doc; add it before implementing.

**Harness fixture markup must match WEB-COMPONENTS.md contract.** Harness deviates → fix harness. Component deviates → fix component. Docs ambiguous → report and skip.

**Pure-logic-first:** Any decision a fix changes that can be a pure function goes in `assets/core--ui-logic.js` with a node test BEFORE the DOM edit.

**Staleness rule (replaces blanket reruns):** A gate row is STALE iff `git diff --name-only <verified-at>..HEAD -- <source files>` is non-empty. Only STALE or FAILED rows are re-run. See `docs/qa-evidence/VERIFICATION-LEDGER.md`.

**Registration guard:** Always use `registerElement()` from `core--base-element.js`. Never call `customElements.define()` directly.

**`ironwood-mega-menu` attributes read by JS:** `data-mega-menu-trigger`, `data-mega-menu-panel`, `data-mega-layout`, `data-mega-rail`, `data-mega-pane`, `data-active`, `data-mega-menu-upgraded` (plus CSS-only `data-ratio` on `.mega-menu__card-media`).

**`ironwood-localization` attributes read or written by JS:** `data-placement`, `data-active-placement`, `data-context`, `data-localization-option`, `data-localization-upgraded`.

**`ironwood-cart-items` attributes read or targeted by JS:** `data-section-id`, `data-cart-url`, `data-cart-add-url`, `data-cart-change-url`, `data-cart-update-url`, `data-label-updated`, `data-label-adjusted`, `data-label-removed`, `data-label-note-saved`, `data-label-error`, `data-cart-region`, `data-cart-live`, `data-cart-accelerated`, `data-cart-update-btn`, `data-cart-line`, `data-line-key`, `data-cart-line-input`, `data-cart-line-error`, `data-cart-error`, `data-cart-remove`, `data-cart-note`, `data-header-cart`, `data-header-cart-count`, `data-label-zero`, `data-label-one`, `data-label-other`.

**`ironwood-cart-drawer` attributes read or written by JS:** `data-section-id`, `data-cart-url`, `data-side`, `data-cart-drawer-upgraded`, `data-cart-drawer-count`, `data-cart-region`, `data-cart-count`, `data-cart-update-btn`, `data-cart-line`, `data-header-cart`, `data-header-cart-count`, `data-label-zero`, `data-label-one`, `data-label-other`.

**`ironwood-product-form` attributes read or written by JS:** `data-cart-url`, `data-cart-add-url`, `data-cart-change-url`, `data-cart-update-url`, `data-label-error`, `data-product-form-error`, `data-unavailable`, `data-sold-out`, `data-recipient-toggle`, `data-recipient-fields`, `data-recipient-input`, `data-recipient-offset`, `data-recipient-error`.
