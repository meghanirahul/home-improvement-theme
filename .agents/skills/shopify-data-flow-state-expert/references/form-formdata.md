# Form, FormData & Payload — Comparison Reference

**Source:** shopify.dev Liquid form tag + Ajax API docs  
**Date verified:** 2026-11-08

---

## Comparison Table

| Layer | What It Is | Creation | Key Facts |
|---|---|---|---|
| **Liquid `form` object** | Server-side Liquid object | Available inside `{% form %}` block | Properties: `posted_successfully?`, `errors`, `id`. Read-only on server. |
| **HTMLFormElement** | Browser DOM form | `<form>` rendered from Liquid | JavaScript: `document.querySelector('form')`. Methods: `.submit()`, `.reset()`. |
| **FormData** | JS object from form fields | `new FormData(formElement)` | Serialises all named, non-disabled form inputs. Auto-includes checkboxes (only when checked). |
| **Ajax payload** | HTTP request body | Constructed in JS | JSON string or FormData. Sent to Shopify storefront endpoint. |
| **In-memory state** | JS variables / class props | Assigned in event handlers | Transient; lost on page unload. Never persisted as commerce authority. |
| **sessionStorage** | Browser tab storage | `sessionStorage.setItem()` | Cleared on tab close. For ephemeral UI hints only. |
| **localStorage** | Browser cross-session storage | `localStorage.setItem()` | Persistent. Must use namespace pattern. Never authoritative for cart/prices/availability. |
| **Server-side cart** | Shopify's cart session | Mutated via Ajax POST | The source of truth. Reconcile from `GET /cart.js` after uncertainty. |

---

## Rules — When to Use Each

### Liquid `form` object
- Use `form.posted_successfully?` to show success state.
- Use `form.errors` / `form.errors | default_errors` to show validation errors.
- Do NOT try to access `form.action` or `form.method` — not exposed in Liquid.

### HTMLFormElement
- Use for native form submission (non-Ajax product forms, contact forms).
- Reference for `new FormData(form)` construction.
- Listen for `submit` event to intercept and use Ajax instead.

### FormData
- Use for `cart/add.js` when intercepting an existing product form:
  ```js
  form.addEventListener('submit', e => {
    e.preventDefault();
    fetch(root + 'cart/add.js', { method: 'POST', body: new FormData(form) });
  });
  ```
- FormData auto-includes: `id` (variant), `quantity`, `properties[*]`, `selling_plan`.
- FormData does NOT include unchecked checkboxes or disabled fields.
- FormData does NOT support the `sections` parameter for bundled section rendering — use JSON for that.

### Ajax Payload (JSON)
- Use for all programmatic cart mutations.
- Preferred for `cart/add.js` (supports `sections`, `selling_plan`, multi-item).
- Required for `cart/change.js`, `cart/update.js`, `cart/clear.js`.
- Always set `Content-Type: application/json` and `Accept: application/json`.

### In-Memory State
- Loading flags, active variant, open quick view product, pending request token.
- Do NOT persist. Reconstruct from DOM or re-fetch if needed.

### sessionStorage
- Ephemeral cross-component communication within the same tab session.
- Recently closed/opened drawer state, last active tab within a component.
- Always have a fallback — sessionStorage may not survive tab restore.

### localStorage
- Recently viewed product handles (not full product data — re-fetch on use).
- User preferences (e.g. dismissed banners — but respect consent).
- Never: cart contents, prices, availability, customer PII.
- Always use namespace pattern from `docs/specs/06-api-state-management.md` API-024.

### Server-side Cart
- Always reconcile UI cart display from `GET /cart.js` after uncertainty.
- After successful `add.js`/`change.js` with `sections` param, use returned section HTML for UI update.
- Cart badge count should update from actual `cart.item_count` in response.

---

## FormData Serialisation Rules

```js
const form = document.querySelector('#product-form');
const formData = new FormData(form);

// What gets included:
// ✅ <input name="id" value="794864053">          → "id": "794864053"
// ✅ <input name="quantity" value="2">             → "quantity": "2"
// ✅ <input name="properties[color]" value="Red">  → "properties[color]": "Red"
// ✅ <input type="checkbox" name="gift" checked>   → "gift": "on"
// ❌ <input type="checkbox" name="opt" unchecked>  → (not included)
// ❌ <input name="hidden" disabled>               → (not included)

// All FormData values are strings
formData.get('quantity'); // "2" (string, not number)
```

---

## Preferred JSON Payload Patterns

### Add to cart (programmatic)
```js
{
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
  body: JSON.stringify({
    items: [{ id: parseInt(variantId, 10), quantity: qty }],
    sections: 'cart-items,cart-icon-bubble',
    sections_url: '/cart'
  })
}
```

### Change quantity
```js
body: JSON.stringify({ id: variantId, quantity: newQty })
```

### Remove item
```js
body: JSON.stringify({ id: lineItemKey, quantity: 0 })
```

### Update cart note + attributes
```js
body: JSON.stringify({
  note: noteValue,
  attributes: { 'gift_wrap': 'Yes' }
})
```
