# Data Flow Chain — 15-Stage Pipeline

**Source:** shopify.dev Liquid + Ajax API docs; Ironwood project specs  
**Date verified:** 2026-11-08 (platform facts; re-verify before Phase 4/6)

> [!NOTE] Project-specific decisions (storage namespace pattern, cache TTLs, cart mutation rules) are in `docs/specs/06-api-state-management.md` API-016–028. This file traces the data pipeline with platform pitfalls.

---

## The 15-Stage Pipeline

```
Stage 1: Shopify Resource
Stage 2: Liquid Object Access
Stage 3: Liquid Property Read
Stage 4: HTML Attribute / Script Output
Stage 5: JavaScript Reading from DOM
Stage 6: Type Restoration
Stage 7: Ajax Payload Construction
Stage 8: HTTP Request
Stage 9: Response Validation
Stage 10: State Update (in-memory)
Stage 11: Storage (sessionStorage / localStorage)
Stage 12: State Restoration / Expiry
Stage 13: Cart Reconciliation
Stage 14: Metafield / Metaobject Mapping
Stage 15: UI Update
```

---

## Stage 1 — Shopify Resource

The authoritative data source. Everything flows from here.
- Product: Shopify catalogue (variants, prices, availability, metafields)
- Cart: current session cart state (items, totals, discounts)
- Section settings: merchant-configured values in Theme Editor
- Metafields: typed values stored against products, collections, pages, etc.

**Rule:** Shopify is always the source of truth for commerce data. Browser state is supplementary.

---

## Stage 2 — Liquid Object Access

Objects are available in Liquid templates depending on context:

| Object | Available On |
|---|---|
| `product` | `product` template, `collections.products` iteration |
| `collection` | `collection` template |
| `cart` | All templates (global) |
| `section.settings` | Inside any section file |
| `request` | All templates (global) |

**Pitfall:** `product` is nil on non-product templates. Always `{% if product %}` guard when accessing from snippets that might render in multiple contexts.

---

## Stage 3 — Liquid Property Read

Accessing the value. Know the type:
- Prices: **integers in cents** (`product.price`, `variant.price`, `line_item.price`)
- Booleans: `available`, `requires_shipping`, `price_varies`
- Strings: `title`, `handle`, `description` (description is HTML)
- Arrays: `product.variants`, `collection.products`, `cart.items`
- Nil: `variant.compare_at_price` when no compare-at price set

**Pitfall:** `0` is TRUTHY in Liquid. `{% if product.price %}` is true even when price is 0.

---

## Stage 4 — HTML Attribute / Script Output

Two patterns for passing Liquid values to JavaScript:

### Pattern A — `data-*` attributes
```liquid
<product-form
  data-product-id="{{ product.id }}"
  data-variant-id="{{ product.selected_or_first_available_variant.id }}"
  data-price="{{ product.price }}"
  data-available="{{ product.available }}"
  data-product="{{ product | json | escape }}"
>
```

### Pattern B — Inline `<script>` JSON block
```liquid
<script type="application/json" id="product-data-{{ section.id }}">
  {{ product | json }}
</script>
```
JS reads: `JSON.parse(document.getElementById('product-data-' + sectionId).textContent)`

**Rules:**
- All `data-*` attribute values are **strings** in the DOM regardless of Liquid type.
- Use `| json | escape` when embedding objects in `data-*` attributes.
- Use `| escape` on string values to prevent XSS in attributes.
- Prefer `<script type="application/json">` for complex objects; avoids attribute quoting issues.

---

## Stage 5 — JavaScript Reading from DOM

```js
// data-* attributes — always strings
const id = element.dataset.productId;         // "12345" (string!)
const price = element.dataset.price;          // "1000" (string!)
const available = element.dataset.available;  // "true" (string!)

// JSON script block
const data = JSON.parse(
  document.getElementById(`product-data-${sectionId}`).textContent
);
```

---

## Stage 6 — Type Restoration

**Always convert strings back to correct types before use:**

```js
const variantId = parseInt(element.dataset.variantId, 10);
const price = parseInt(element.dataset.price, 10);       // cents
const available = element.dataset.available === 'true';   // boolean
const product = JSON.parse(element.dataset.product);     // object
```

**Pitfall table:**

| DOM value | Naive read | Correct read |
|---|---|---|
| `"12345"` | `"12345"` (string) | `parseInt("12345", 10)` → `12345` |
| `"true"` | `"true"` (truthy string) | `=== 'true'` → `true` boolean |
| `"false"` | `"false"` (TRUTHY string!) | `=== 'true'` → `false` boolean |
| `"1000"` | `"1000"` (string) | `parseInt("1000", 10)` → `1000` cents |
| `"null"` | `"null"` (truthy string) | `JSON.parse("null")` → `null` |

---

## Stage 7 — Ajax Payload Construction

**Cart add (JSON):**
```js
const payload = {
  items: [{ id: variantId, quantity: qty }],
  sections: 'cart-items,cart-icon-bubble'
};
```

**Cart change (JSON):**
```js
const payload = { id: variantId, quantity: newQty };        // by variant ID
const payload = { line: lineIndex, quantity: newQty };       // by 1-based index
const payload = { id: `${variantId}:${hash}`, quantity: 0}; // remove by key
```

**FormData (from ATC form):**
```js
const formData = new FormData(formElement);
// formData automatically includes: id (variant_id), quantity, properties, selling_plan
```

---

## Stage 8 — HTTP Request

Use `assets/core--request.js` in Ironwood. For platform rules, see `ajax-index.md` and `request-patterns.md` in `shopify-ajax-api-expert`.

Key rules:
- Locale-aware: always `window.Shopify.routes.root` as base.
- Cart POSTs: never abort, never blindly retry.
- GET reads: AbortController for cancellation.

---

## Stage 9 — Response Validation

Before consuming any Ajax response:

```js
// 1. Check HTTP status
if (!response.ok) {
  const error = await response.json().catch(() => ({}));
  throw new CartError(error.description || error.message || `HTTP ${response.status}`);
}

// 2. Parse JSON
const data = await response.json();

// 3. Validate expected shape
if (!Array.isArray(data.items)) throw new Error('Invalid cart response');

// 4. Check for null sections
const sectionHtml = data.sections?.['cart-items'];
if (sectionHtml == null) console.warn('cart-items section failed to render');
```

---

## Stage 10 — State Update (In-Memory)

In-memory state lives only for the current page session:

| State Type | Storage | Examples |
|---|---|---|
| Transient UI | In-memory (class property) | Open drawer, active modal, loading flag |
| Current product data | In-memory | Quick view product, selected variant |
| Pending request | In-memory (AbortController) | Active search request |
| Search state | In-memory | Current query, active suggestion index |

Do not persist transient UI state to storage.

---

## Stage 11 — Storage (sessionStorage / localStorage)

| Storage | Scope | Use For | Never Store |
|---|---|---|---|
| `sessionStorage` | Tab, cleared on close | Ephemeral UI hints, last active tab, recently open drawer | Commerce state, PII |
| `localStorage` | Cross-session, same origin | Recently viewed handles, UI preferences | Cart state, prices, availability, PII |

**localStorage namespace pattern** (from `docs/specs/06-api-state-management.md` API-024):
```
theme:{shop}:{locale}:{feature}:v1
```

Must implement: versioning, schema validation, size limits, deduplication, expiry, corrupted-JSON handling, quota error handling.

---

## Stage 12 — State Restoration / Expiry

```js
// Read with validation and expiry
function readFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { data, expires, version } = JSON.parse(raw);
    if (version !== CURRENT_VERSION) return null;  // schema mismatch
    if (Date.now() > expires) { localStorage.removeItem(key); return null; }
    return data;
  } catch {
    localStorage.removeItem(key); // corrupted
    return null;
  }
}
```

**sessionStorage restoration gotcha:** May not survive tab restore in some browsers. Always have a re-fetch fallback.

---

## Stage 13 — Cart Reconciliation

After uncertain cart mutation:
1. Do NOT retry the mutation.
2. Fetch `GET /cart.js` for authoritative state.
3. Update all cart UI from the authoritative response.

After successful cart mutation with sections:
- Use the returned `sections` HTML to update cart drawer and badge in one operation.
- Never read cart count from localStorage as authoritative.

---

## Stage 14 — Metafield / Metaobject Mapping

Metafield values flow: Shopify Admin → Liquid metafield object → `.value` → HTML → JS.

**Type pitfalls:**

| Metafield type | Liquid `.value` | JSON output | JS type after JSON.parse |
|---|---|---|---|
| `number_integer` | Integer | `1000` | `number` |
| `number_decimal` | Decimal | `10.5` | `number` |
| `boolean` | Boolean | `true` | `boolean` |
| `single_line_text_field` | String | `"text"` | `string` |
| `json` | Pre-parsed Hash/Array | `{"key":"val"}` | `object`/`array` |
| `product_reference` | Product object | `{id:..., title:...}` | `object` |
| `list.*` | Array | `[...]` | `array` |
| nil metafield | nil | `null` | `null` |

Always validate type after deserialization — never assume.

---

## Stage 15 — UI Update

After state update, update the DOM:

```js
// Replace section HTML from Section Rendering API
const sectionEl = document.getElementById(`shopify-section-${sectionId}`);
if (sectionEl && html) {
  sectionEl.innerHTML = html;
  // Re-init any Web Components (they handle shopify:section:load)
  document.dispatchEvent(new CustomEvent('shopify:section:load', {
    detail: { sectionId }
  }));
}

// Update badge count from cart state
const badge = document.querySelector('[data-cart-count]');
if (badge) badge.textContent = cart.item_count;
```

**Rule:** Always re-dispatch `shopify:section:load` after replacing section HTML to allow Web Components to reinitialise. See `docs/specs/05-javascript-web-components.md`.
