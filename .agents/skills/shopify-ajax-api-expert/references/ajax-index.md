# Ajax API Index — All Endpoints

**Source:** https://shopify.dev/docs/api/ajax/reference  
**Date verified:** 2026-11-08 (official .md endpoint confirmed; re-verify before Phase 4)

> [!NOTE] Project-specific rules (locale routing, cart mutation serialisation, storage namespaces, cache policy) are in `docs/specs/06-api-state-management.md`. This file holds platform facts only.

---

## Overview

- Lightweight REST endpoints for Shopify-hosted themes only. Cannot be used on custom storefronts.
- HTTP methods: `GET` (read) and `POST` (update cart for current session).
- **Unauthenticated** — no access tokens or client ID required.
- No hard rate limits, but subject to abuse-prevention measures.
- All responses: JSON-formatted data.
- **Product JSON responses: max 250 variants.**
- Cannot read customer or order data, cannot update store data.
- Always use `window.Shopify.routes.root` as base URL (locale-aware, **always ends in `/`**).

```js
fetch(window.Shopify.routes.root + 'cart.js')
  .then(r => r.json())
  .then(data => data);
```

---

## Full Endpoint Table

| Endpoint | Method | Returns | Key Notes |
|---|---|---|---|
| `/{locale}/cart.js` | GET | Full cart JSON | Authoritative cart state |
| `/{locale}/cart/add.js` | POST | Added **items** JSON (NOT full cart) | Accepts JSON or FormData |
| `/{locale}/cart/change.js` | POST | Full cart JSON | One line item at a time |
| `/{locale}/cart/update.js` | POST | Full cart JSON | Quantities, note, attributes, discounts |
| `/{locale}/cart/clear.js` | POST | Empty cart JSON | Does NOT clear attributes or note |
| `/{locale}/cart/prepare_shipping_rates.json` | POST | null | Initiates rate calculation |
| `/{locale}/cart/async_shipping_rates.json` | GET | Rates JSON or null | Poll after prepare; preferred over sync |
| `/{locale}/cart/shipping_rates.json` | GET | Rates JSON | Synchronous, throttled — not recommended |
| `/{locale}/products/{handle}.js` | GET | Product JSON | Max 250 variants |
| `/{locale}/search/suggest.json` | GET | Search results JSON | Predictive search |
| `/{locale}/search/suggest` | GET | Rendered section HTML | Requires `section_id` param |
| `/{locale}/recommendations/products.json` | GET | Recommended products JSON | `product_id` required |
| `/{locale}/recommendations/products` | GET | Rendered section HTML | `product_id` + `section_id` required |
| `any-url?sections=id1,id2` | GET | Sections JSON | Up to 5 sections per request |
| `any-url?section_id=id` | GET | Single section HTML | Returns 404 if not found |

---

## Locale-Aware URL Construction

```js
// CORRECT — works in all locales and markets
const base = window.Shopify.routes.root; // e.g. '/' or '/en-us/'
fetch(base + 'cart.js');
fetch(base + 'cart/add.js');
fetch(base + 'products/my-product.js');
fetch(base + 'search/suggest.json?q=drill');

// WRONG — breaks on non-default locales
fetch('/cart.js');
fetch('/cart/add.js');
```

---

## Critical Facts (carry to all request work)

1. `add.js` returns added **items array** — NOT the full cart. Fetch `/cart.js` for updated totals.
2. `cart/clear.js` does NOT clear cart `attributes` or `note`.
3. `cart/change.js` only modifies **existing** line items. Returns error for new items.
4. `cart/update.js` does NOT validate inventory quantity.
5. Line item `key` changes when properties or discounts change — not stable as a client-side identifier.
6. When specifying `selling_plan` in `change.js`, must use `line` (not `id`) to identify item.
7. Sections failing to render return `null` in bundled rendering (HTTP 200 still returned).
8. Product JSON max 250 variants.
9. After Admin API product changes, allow seconds before Cart API sees update (retry with backoff on 422).
10. `resources[options][fields]` in predictive search is **DEPRECATED** — do not use.
