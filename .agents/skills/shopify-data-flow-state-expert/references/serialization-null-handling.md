# Serialisation & Null Handling

**Source:** shopify.dev Liquid json filter + Ajax API docs  
**Date verified:** 2026-11-08

---

## `json` Filter Behaviour

```liquid
{{ nil | json }}              → null
{{ "" | json }}               → ""         (empty string ≠ null)
{{ 0 | json }}                → 0
{{ false | json }}            → false
{{ true | json }}             → true
{{ "hello" | json }}          → "hello"
{{ product | json }}          → { "id": 123, "title": "...", ... }
{{ product.variants | json }} → [{ "id": ..., ... }, ...]
{{ undefined_var | json }}    → null       (undefined var is nil in Liquid)
```

**Key distinction:** `nil` → `null` but `""` → `""`. They are different JSON values. Guard downstream consumers for both.

---

## data-* Attributes Are Always Strings

| Liquid output | HTML attribute | `dataset` read | Correct JS type |
|---|---|---|---|
| `{{ product.id }}` = `12345` | `data-id="12345"` | `"12345"` (string) | `parseInt(el.dataset.id, 10)` |
| `{{ product.price }}` = `1000` | `data-price="1000"` | `"1000"` (string) | `parseInt(el.dataset.price, 10)` |
| `{{ variant.available }}` = `true` | `data-available="true"` | `"true"` (string) | `el.dataset.available === 'true'` |
| `{{ variant.available }}` = `false` | `data-available="false"` | `"false"` (**truthy** string!) | `el.dataset.available === 'true'` |
| `{{ product | json \| escape }}` | `data-product="{...}"` | `"{...}"` (string) | `JSON.parse(el.dataset.product)` |
| `{{ nil \| json }}` = `null` | `data-value="null"` | `"null"` (truthy string!) | `JSON.parse(el.dataset.value)` → `null` |

> [!CAUTION] `"false"` and `"null"` as data-attribute strings are TRUTHY in JS. `if (el.dataset.available)` is true even when it contains `"false"`. Always compare with `=== 'true'`.

---

## Money / Cents

| Context | Type | Value for $10.00 | How to Display |
|---|---|---|---|
| `product.price` (Liquid) | Integer | `1000` | `{{ product.price \| money }}` |
| Product JSON API `price` | Integer | `1000` | Format server-side or format with Shopify's money format |
| Predictive search `price` | **String** | `"10.00"` | Already formatted — display directly |
| Cart `total_price` | Integer | `1000` | Render via Section Rendering or use Shopify's `Shopify.formatMoney()` |

> [!IMPORTANT] Predictive search and product JSON use different formats for prices. Predictive search prices are pre-formatted strings (`"12.00"`). Product and cart API prices are cents integers (`1200`).

**Never manually divide by 100 or multiply by 100 for display.** Use Liquid money filters for display, or `window.Shopify.formatMoney()` in JS (available via theme settings or Shopify CDN).

---

## Nil and Null Handling

### Liquid nil

| Situation | Liquid Result |
|---|---|
| Property not set | `nil` |
| Non-existent key | `nil` |
| `nil \| json` | `"null"` (string) — produces JSON null literal |
| `nil \| money` | `""` (empty string — no crash) |
| `nil \| size` | `0` |
| `{% if nil %}` | Falsy — else branch taken |
| `{% if nil == blank %}` | `true` |

### JSON null in JS

```js
JSON.parse('null');        // null (JS null)
JSON.parse('"null"');      // "null" (the string)
typeof null === 'object';  // true — always typeof-guard before property access

const val = JSON.parse(el.dataset.value);
if (val !== null && typeof val === 'object') {
  // safe to access val.property
}
```

---

## Metafield Type to JS Type

After `{{ product.metafields.ns.key | json }}` and `JSON.parse()`:

| Metafield type | Liquid type | JSON → JS |
|---|---|---|
| `single_line_text_field` | String | `string` |
| `number_integer` | Integer | `number` (safe integer) |
| `number_decimal` | Decimal | `number` (float) |
| `boolean` | Boolean | `boolean` |
| `json` | Pre-parsed hash/array | `object` or `array` |
| `product_reference` | Product object | `object` with product properties |
| `list.*` | Array | `array` |
| nil metafield | nil | `null` |
| `color` | Color object | `object` (verify exact shape on shopify.dev) |
| `rating` | Rating object | `object` with `.value`, `.scale_min`, `.scale_max` |
| `measurement` (weight/volume/dimension) | Measurement object | `object` with `.value`, `.unit` |

Always validate the type after deserialization:
```js
const mfVal = JSON.parse(el.dataset.specSheet);
if (mfVal === null) return; // metafield not set
if (typeof mfVal !== 'object') return; // unexpected type
```

---

## Error Recovery Patterns

### JSON parse failure
```js
function safeParseJSON(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}
const product = safeParseJSON(el.dataset.product, {});
```

### Missing API response property
```js
// Use optional chaining + nullish coalescing
const count = cart?.item_count ?? 0;
const sectionHtml = data?.sections?.['cart-items'] ?? null;
```

### localStorage read failure
```js
function readLocalStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // QuotaExceededError, SecurityError, etc.
  }
}
```

### Cart API error response
```js
const r = await fetch(root + 'cart/add.js', { ... });
if (!r.ok) {
  const err = await r.json().catch(() => ({}));
  // err.status, err.message, err.description
  showUserFriendlyError(err.description || 'Could not add to cart');
  return;
}
const data = await r.json();
```

---

## Type Preservation Checklist

Before shipping any data-flow implementation:

- [ ] All `data-*` attributes read as strings — parsed before comparison or arithmetic
- [ ] `"false"` string never used in truthiness check without `=== 'true'`
- [ ] `"null"` string never used in truthiness check without `JSON.parse()`
- [ ] Prices from product/cart API treated as cents (integers)
- [ ] Prices from predictive search treated as formatted strings
- [ ] `localStorage` reads wrapped in try/catch
- [ ] `JSON.parse()` calls wrapped in try/catch
- [ ] Metafield values nil-checked before `.value` access in Liquid
- [ ] Metafield JS values type-checked after deserialization
- [ ] No raw server error messages shown to customers
