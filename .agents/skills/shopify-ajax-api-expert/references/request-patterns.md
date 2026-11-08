# Request Patterns — Ironwood Theme

**Source:** https://shopify.dev/docs/api/ajax | /reference/cart  
**Date verified:** 2026-11-08 (official docs + project specs; re-verify before Phase 4)

> [!IMPORTANT] This file covers platform facts and decision guidelines only. For project-specific implementation details, see `assets/core--request.js` (fetch wrapper) and `docs/specs/06-api-state-management.md` (API-001 through API-028). Do NOT restate project storage key patterns, cache TTLs, or cart serialisation rules here.

---

## Identifier Types (Critical — Do Not Confuse)

| Identifier | Type | Used For | Notes |
|---|---|---|---|
| **Product ID** | Integer | Recommendations API (`product_id`) | From `product.id` in Liquid; `product.id` in product JSON |
| **Variant ID** | Integer | Add to cart (`id`), change by variant | `variant.id` in Liquid; `variant.id` in product JSON |
| **Line item key** | String `"variantId:hash"` | Exact line item targeting in `change.js` | UNSTABLE — changes when properties or discounts change |
| **Line index** | Integer (1-based) | `change.js` `line:` param, `selling_plan` changes | UNSTABLE — changes after any cart merge/reorder |
| **Product handle** | String | Product JSON endpoint `GET /products/{handle}.js` | Stable; from `product.handle` in Liquid |

**Rule:** Prefer `key` (full string) over integer `id` and over `line` (index) for `change.js` when targeting a specific existing line item — it unambiguously identifies that exact item. But note `key` is unstable across mutations.

---

## Locale-Aware URL Construction

Always prepend `window.Shopify.routes.root` (always ends in `/`):

```js
// CORRECT
const root = window.Shopify.routes.root; // '/' or '/en-us/'
fetch(root + 'cart.js');
fetch(root + 'cart/add.js');
fetch(root + 'products/my-handle.js');
fetch(root + 'search/suggest.json?q=drill');
fetch(root + 'recommendations/products.json?product_id=123&limit=4');

// WRONG — breaks in non-default locales
fetch('/cart.js');
fetch('/cart/add.js');
```

---

## JSON vs FormData

| Scenario | Recommended Format | Notes |
|---|---|---|
| `cart/add.js` — programmatic | JSON (`Content-Type: application/json`) | Cleaner; supports `selling_plan`, multi-item arrays |
| `cart/add.js` — from ATC form | FormData | Use `new FormData(formElement)`; Shopify auto-reads all named inputs |
| `cart/change.js` | JSON | No FormData support |
| `cart/update.js` | JSON | No FormData support |
| `cart/clear.js` | JSON (empty body or `{}`) | No FormData support |

**JSON add pattern:**
```js
fetch(root + 'cart/add.js', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
  body: JSON.stringify({ items: [{ id: variantId, quantity: 1 }], sections: 'cart-items' })
});
```

**FormData add pattern:**
```js
const form = document.querySelector('form[action$="/cart/add"]');
fetch(root + 'cart/add.js', {
  method: 'POST',
  body: new FormData(form)
});
```

---

## AbortController — Read Requests Only

Use AbortController to cancel stale GET requests when a newer one supersedes:

```js
// Use assets/core--request.js for this in Ironwood — do not reimplement
// Pattern (illustrative only):
let controller = new AbortController();

function fetchSearch(query) {
  controller.abort(); // Cancel previous
  controller = new AbortController();
  return fetch(root + `search/suggest.json?q=${query}`, {
    signal: controller.signal
  }).catch(err => {
    if (err.name === 'AbortError') return; // Expected — not an error
    throw err;
  });
}
```

**Abort only for GETs:** `predictive search`, `product JSON`, `quick view data`, `recommendations`, `collection section refreshes`.  
**NEVER abort:** `cart/add.js`, `cart/change.js`, `cart/update.js`, `cart/clear.js`.

---

## Cart Mutation Rules (from spec 06 — CRITICAL)

| Rule | Ref | Reason |
|---|---|---|
| Never abort a sent cart POST | API-012 | Server may have already processed it |
| After uncertain outcome, reconcile via `GET /cart.js` | API-013 | Only source of truth |
| Never blindly retry `add.js` | API-013 | May have already succeeded — doubles the quantity |
| Serialize conflicting mutations | API-014 | Prevents race conditions on cart state |

---

## Race Condition and Stale Response Protection

For read requests: use a **sequence token** to discard out-of-order responses:

```js
// Illustrative pattern — use assets/core--request.js in Ironwood
let searchSeq = 0;
function fetchSuggest(q) {
  const seq = ++searchSeq;
  fetch(root + `search/suggest.json?q=${q}`)
    .then(r => r.json())
    .then(data => {
      if (seq !== searchSeq) return; // Stale — discard
      renderResults(data);
    });
}
```

---

## Cart Reconciliation Pattern

After any uncertain cart mutation state:

```js
// 1. Do NOT retry the mutation
// 2. Fetch authoritative cart state
fetch(root + 'cart.js', { headers: { Accept: 'application/json' } })
  .then(r => r.json())
  .then(cart => updateUIFromAuthorativeCart(cart));
```

---

## Error Response Shapes

### Cart add/change/update errors
```json
{ "status": 422, "message": "Cart Error", "description": "You can't add more Product Name to the cart." }
{ "status": 404, "message": "Cart Error", "description": "Cannot find variant" }
{ "status": "bad_request", "message": "...", "description": "..." }
```

### Rate limit (429)
```json
{ "status": 429, "message": "Too many requests", "description": "Throttled" }
```
Plus `Retry-After: 1` response header.

**All error handling must cover:** invalid HTTP response, HTTP errors (4xx/5xx), network errors, timeouts, AbortError, invalid JSON, missing expected properties, empty results, stale responses, rate-limiting. See API-015.

---

## Platform Limits and Security Boundaries

| Limit | Value | Notes |
|---|---|---|
| Product JSON variants | 250 max | Use Liquid for products with more variants |
| Section rendering per request | 5 max | Split into multiple requests if needed |
| Recommendation results | 10 max | Per `intent` per request |
| Predictive search results | 10 max | Per resource type |
| Cart API | No hard rate limit | Subject to abuse-prevention |
| Predictive search | Throttled at high volume | 429 with `Retry-After` header |

**Security:**
- No Admin API keys in theme JS — ever.
- No Storefront GraphQL API tokens in theme assets.
- Ajax API endpoints only authenticate against the current visitor session.
- Never expose raw server error messages to customer-facing UI.
- Never log sensitive customer data in console.
