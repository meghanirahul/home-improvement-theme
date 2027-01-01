# Security Audit (P02)

Date: 2027-01-01
Scope: All first-party JS (`assets/*.js` excluding `vendor-*`), `layout/*.liquid`, `sections/*.liquid`, `snippets/*.liquid`.

## 1. DOM HTML Insertion (`innerHTML` / `outerHTML` / `insertAdjacentHTML`)

Every match in first-party theme code:

| File | Line | Code | Source | Safe? |
|---|---|---|---|---|
| `assets/component--cart-drawer.js` | 79 | `region.innerHTML = nextRegion.innerHTML;` | Same-origin Section Rendering HTML (`/cart?section_id=cart-drawer`) parsed via `DOMParser` | Yes |
| `assets/component--cart-items.js` | 135 | `region.innerHTML = nextRegion.innerHTML;` | Same-origin Section Rendering HTML (`section_id=main-cart`) parsed via `DOMParser` | Yes |
| `assets/component--facets.js` | 224 | `currentResults.innerHTML = nextResults.innerHTML;` | Same-origin collection/search Section Rendering HTML parsed via `DOMParser` | Yes |
| `assets/component--facets.js` | 230 | `currentActive.innerHTML = nextActive.innerHTML;` | Same-origin collection/search Section Rendering HTML | Yes |
| `assets/component--facets.js` | 237 | `currentCount.innerHTML = nextCount.innerHTML;` | Same-origin collection/search Section Rendering HTML | Yes |
| `assets/component--facets.js` | 246 | `currentTriggerLabel.innerHTML = nextTriggerLabel.innerHTML;` | Same-origin collection/search Section Rendering HTML | Yes |
| `assets/component--facets.js` | 252 | `currentSortForm.innerHTML = nextSortForm.innerHTML;` | Same-origin collection/search Section Rendering HTML | Yes |
| `assets/component--facets.js` | 259 | `currentForm.innerHTML = nextForm.innerHTML;` | Same-origin collection/search Section Rendering HTML | Yes |
| `assets/component--pickup-availability.js` | 51 | `this._content.innerHTML = '';` | Empty string clear | Yes |
| `assets/component--pickup-availability.js` | 108 | `this._content.innerHTML = fetched ? fetched.innerHTML : '';` | Same-origin Section Rendering HTML (`section_id=pickup-availability`) | Yes |
| `assets/component--predictive-search.js` | 301 | `this._results.innerHTML = '';` | Empty string clear | Yes |
| `assets/component--predictive-search.js` | 313 | `this._results.innerHTML = html;` | Same-origin Shopify predictive search section HTML captured at line 450 | Yes |
| `assets/component--predictive-search.js` | 450 | `const payload = { html: fetched.innerHTML, ... };` | Same-origin Shopify predictive search Section Rendering HTML | Yes |
| `assets/component--product-recommendations.js` | 104 | `this._content.innerHTML = '';` | Empty string clear | Yes |
| `assets/component--product-recommendations.js` | 110 | `this._content.innerHTML = fetched.innerHTML;` | Same-origin Shopify product recommendations Section Rendering HTML | Yes |
| `assets/component--quick-view.js` | 136 | `this._body.innerHTML = fetched.outerHTML;` | Same-origin Section Rendering HTML (`section_id=quick-view`) | Yes |
| `assets/component--recently-viewed.js` | 103 | `return card.innerHTML;` | Same-origin Section Rendering HTML (`section_id=recently-viewed-card`) | Yes |
| `assets/component--recently-viewed.js` | 117 | `li.innerHTML = r.value;` | Value returned from line 103 (same-origin Section Rendering HTML) | Yes |
| `assets/component--sticky-atc.js` | 148 | `this._stickyPrice.innerHTML = this._mainPrice.innerHTML;` | Copy of existing same-document price DOM node | Yes |
| `assets/component--variant-picker.js` | 345 | `root.innerHTML = nextRoot.innerHTML;` | Same-origin product Section Rendering HTML parsed via `DOMParser` | Yes |
| `assets/component--variant-picker.js` | 369 | `currentPickerInner.innerHTML = nextPickerInner.innerHTML;` | Same-origin product Section Rendering HTML | Yes |
| `assets/component--variant-picker.js` | 375 | `currentPrice.innerHTML = nextPrice.innerHTML;` | Same-origin product Section Rendering HTML | Yes |
| `assets/component--variant-picker.js` | 381 | `currentSpecs.innerHTML = nextSpecs.innerHTML;` | Same-origin product Section Rendering HTML | Yes |
| `assets/component--variant-picker.js` | 387 | `currentPlans.innerHTML = nextPlans.innerHTML;` | Same-origin product Section Rendering HTML | Yes |

- `insertAdjacentHTML`: 0 occurrences.
- `document.write`: 0 occurrences.
- `outerHTML` write: 0 occurrences (line 136 of `component--quick-view.js` reads `fetched.outerHTML`).

## 2. Dynamic Code Execution & Secrets

- `eval(`: 0 occurrences in first-party theme code.
- `new Function`: 0 occurrences in first-party theme code.
- Secret scan (`shpat_`, `shpca_`, `shppa_`, `shpss_`, `sk_live_`, `AKIA*`, `api_key`, `password=`): 0 occurrences across `layout/`, `sections/`, `snippets/`, `assets/*.js`.

## 3. Browser Storage Audit (`localStorage` / `sessionStorage`)

All browser storage access is centralized in `assets/core--storage.js`. Only two consumers exist:
1. `assets/component--predictive-search.js` — stores recent search query strings (capped, user-clearable), gated by `core--privacy.js` (`canPersistNonEssential()`).
2. `assets/component--recently-viewed.js` — stores up to 8 product handles (no prices, cart, or customer data), gated by `core--privacy.js`.

No customer PII, cart totals, prices, inventory, emails, tokens, or auth state are stored in `localStorage` or `sessionStorage`.

## Summary
- PASS: All 24 `innerHTML` uses are strictly empty clears, same-document price mirrors, or same-origin Shopify Section Rendering HTML.
- PASS: Zero `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, secrets, or customer data in storage.
