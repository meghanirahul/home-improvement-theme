---
description: "model_decision: enforce markup contract, attribute registry, pure-logic-first, and ledger staleness rule for Web Components."
---
# Component Contract

Markup contract source: `docs/WEB-COMPONENTS.md` (selectors, attributes, slot structure).
Any attribute a component reads MUST be listed in that doc; add it before implementing.

**E2E suites verify runtime behavior against WEB-COMPONENTS.md contract.** Suite deviates → fix suite. Component deviates → fix component. Docs ambiguous → report and skip.

**Pure-logic-first:** Any decision a fix changes that can be a pure function goes in `assets/core--ui-logic.js` with a node test BEFORE the DOM edit.

**Staleness rule (replaces blanket reruns):** A gate row is STALE iff `git diff --name-only <verified-at>..HEAD -- <source files>` is non-empty. Only STALE or FAILED rows are re-run. See `docs/qa-evidence/VERIFICATION-LEDGER.md`.

**Registration guard:** Always use `registerElement()` from `core--base-element.js`. Never call `customElements.define()` directly.

**`ironwood-mega-menu` attributes read by JS:** `data-mega-menu-trigger`, `data-mega-menu-panel`, `data-mega-layout`, `data-mega-rail`, `data-mega-pane`, `data-active`, `data-mega-menu-upgraded` (plus CSS-only `data-ratio` on `.mega-menu__card-media`).

**`ironwood-localization` attributes read or written by JS:** `data-placement`, `data-active-placement`, `data-context`, `data-localization-option`, `data-localization-upgraded`.

**`ironwood-cart-items` attributes read or targeted by JS:** `data-section-id`, `data-cart-url`, `data-cart-add-url`, `data-cart-change-url`, `data-cart-update-url`, `data-label-updated`, `data-label-adjusted`, `data-label-removed`, `data-label-note-saved`, `data-label-error`, `data-cart-region`, `data-cart-live`, `data-cart-accelerated`, `data-cart-update-btn`, `data-cart-line`, `data-line-key`, `data-cart-line-input`, `data-cart-line-error`, `data-cart-error`, `data-cart-remove`, `data-cart-note`, `data-header-cart`, `data-header-cart-count`, `data-label-zero`, `data-label-one`, `data-label-other`.

**`ironwood-cart-drawer` attributes read or written by JS:** `data-section-id`, `data-cart-url`, `data-side`, `data-cart-drawer-upgraded`, `data-cart-drawer-count`, `data-cart-region`, `data-cart-count`, `data-cart-update-btn`, `data-cart-line`, `data-header-cart`, `data-header-cart-count`, `data-label-zero`, `data-label-one`, `data-label-other`.

**`ironwood-product-form` attributes read or written by JS:** `data-cart-url`, `data-cart-add-url`, `data-cart-change-url`, `data-cart-update-url`, `data-label-error`, `data-label-unconfirmed`, `data-product-form-error`, `data-pending`, `data-unavailable`, `data-sold-out`, `data-recipient-toggle`, `data-recipient-control`, `data-recipient-fields`, `data-recipient-input`, `data-recipient-offset`, `data-recipient-error`.

**`ironwood-variant-picker` attributes read or written by JS:** `data-section-id`, `data-update-url`, `data-product-url`, `data-product-id`, `data-label-add`, `data-label-sold-out`, `data-label-unavailable`, `data-label-error`, `data-pending`, `data-unavailable`, `data-sold-out`, `data-product-form-error`, `data-option-value-id`, `data-option-position`, `data-option-selected-value`, `data-variant-picker`, `data-variant-state`, `data-selected-variant-id`, `data-variant-available`, `data-qty-min`, `data-qty-max`, `data-qty-step`, `data-featured-media-id`, `data-product-price`, `data-product-sku-weight`, `data-selling-plans-slot`.

**`ironwood-product-gallery` attributes read or written by JS:** `data-section-id`, `data-product-id`, `data-zoom-dialog-id`, `data-media-ids`, `data-gallery-upgraded`, `data-gallery-viewport`, `data-gallery-slide`, `data-media-id`, `data-media-index`, `data-media-type`, `data-gallery-thumb`, `data-gallery-zoom`, `data-zoom-src`, `data-zoom-alt`, `data-zoom-body`, `data-zoom-image`.

**`ironwood-pickup-availability` attributes read or written by JS:** `data-section-id`, `data-root-url`, `data-variant-id`, `data-pickup-content`, `data-pickup-location`.

**`ironwood-product-recommendations` attributes read or written by JS:** `data-section-id`, `data-url`, `data-loaded`, `data-recommendations-content`, `data-recommendations-item`.

**`ironwood-sticky-atc` attributes read or written by JS:** `data-section-id`, `data-sticky-visible`, `data-sticky-price`, `data-sticky-submit`.

**`ironwood-selling-plans` attributes read or written by JS:** `data-section-id`, `data-form-id`, `data-selling-plans-slot`, `data-requires-selling-plan`, `data-selling-plan-input`, `data-price-formatted`, `data-compare-formatted`, `data-label-regular`, `data-label-sale`.

**`ironwood-facets` attributes read or written by JS:** `data-section-id`, `data-facets-live`, `data-facets-form`, `data-facets-context`, `data-facets-results`, `data-facets-active`, `data-facets-count`, `data-facet-group`, `data-facet-input`, `data-facet-sort`, `data-facet-remove`, `data-facet-clear`.

**`ironwood-predictive-search` attributes read or written by JS:** `data-predictive-search-open`, `data-predictive-url`, `data-search-url`, `data-popular-searches`, `data-label-popular`, `data-label-recent`, `data-label-clear-recent`, `data-predictive-clear-recent`, `data-search-term`, `data-results-label-one`, `data-results-label-other`, `data-predictive-input`, `data-predictive-results`, `data-predictive-search-results`, `data-results-count`, `data-predictive-live`.

**`ironwood-quick-view` attributes read or written by JS:** `data-quick-view-trigger`, `data-quick-view-url`, `data-quick-view-root`, `data-quick-view-title`, `data-quick-view-heading`, `data-quick-view-body`.

**`ironwood-recently-viewed` attributes read or written by JS:** `data-root-url`, `data-current-handle`, `data-limit`, `data-recent-list`, `data-recent-clear`, `data-recent-card`.
