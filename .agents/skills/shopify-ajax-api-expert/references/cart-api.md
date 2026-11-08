# Cart API — Payloads, Responses, Error Handling

**Source:** https://shopify.dev/docs/api/ajax/reference/cart.md  
**Date verified:** 2026-11-08 (official .md endpoint confirmed; re-verify before Phase 4)

---

## `GET /{locale}/cart.js`

Returns full cart as JSON. All monetary values in customer's **presentment currency**.

### Full Cart Response Shape

```json
{
  "token": "Z2NwLXVzLXdlc3Qx...?key=0d99...",
  "note": "Hello!",
  "attributes": { "Gift wrap": "Yes" },
  "original_total_price": 3399,
  "total_price": 2925,
  "total_discount": 474,
  "total_weight": 500,
  "item_count": 2,
  "items": [ /* line_item objects — see below */ ],
  "requires_shipping": true,
  "currency": "CAD",
  "items_subtotal_price": 3149,
  "cart_level_discount_applications": [
    {
      "type": "automatic",
      "key": "468373bf-...",
      "title": "Ingredient Sale",
      "value": "10.0",
      "value_type": "percentage",
      "allocation_method": "across",
      "target_selection": "all",
      "target_type": "line_item",
      "total_allocated_amount": 224
    }
  ]
}
```

---

## `POST /{locale}/cart/add.js`

Adds one or multiple variants. **Returns added items, NOT the full cart.**

### Request Body (JSON preferred)

```json
{
  "items": [
    {
      "id": 36110175633573,
      "quantity": 2,
      "properties": { "Custom Engraving": "Happy Birthday" },
      "selling_plan": 183638
    }
  ],
  "sections": "cart-items,cart-footer",
  "sections_url": "/cart"
}
```

| Field | Required | Notes |
|---|---|---|
| `items` | Yes | Array of line item objects to add |
| `items[].id` | Yes | Variant ID (integer) |
| `items[].quantity` | No | Defaults to 1 |
| `items[].properties` | No | Key-value custom properties object |
| `items[].selling_plan` | No | Selling plan ID for subscriptions |
| `items[].parent_id` | No | For bundled child items |
| `sections` | No | Comma-separated section IDs to render (up to 5) |
| `sections_url` | No | Page context for section rendering (must start with `/`) |

**FormData alternative:**
```js
const form = document.querySelector('form[action$="/cart/add"]');
fetch(window.Shopify.routes.root + 'cart/add.js', {
  method: 'POST',
  body: new FormData(form)
});
```

### Response Shape (added items, not full cart)

```json
{
  "items": [
    {
      "id": 36323170943141,
      "quantity": 1,
      "variant_id": 36323170943141,
      "key": "36323170943141:b15f59bb...",
      "title": "Great Granola Bar",
      "price": 2000,
      "original_price": 2000,
      "discounted_price": 2000,
      "line_price": 2000,
      "original_line_price": 2000,
      "total_discount": 0,
      "discounts": [],
      "sku": "",
      "grams": 0,
      "vendor": "shopify",
      "taxable": true,
      "product_id": 5680114172069,
      "product_has_only_default_variant": true,
      "gift_card": false,
      "final_price": 2000,
      "final_line_price": 2000,
      "url": "/products/great-granola-bar?variant=36323170943141",
      "featured_image": {
        "aspect_ratio": 1.504,
        "alt": "Great Granola Bar",
        "height": 1277,
        "url": "https://cdn.shopify.com/...",
        "width": 1920
      },
      "image": "https://cdn.shopify.com/...",
      "handle": "great-granola-bar",
      "requires_shipping": true,
      "product_type": "",
      "product_title": "Great Granola Bar",
      "product_description": "...",
      "variant_title": null,
      "variant_options": ["Default Title"],
      "options_with_values": [{ "name": "Title", "value": "Default Title" }],
      "line_level_discount_allocations": [],
      "line_level_total_discount": 0,
      "quantity_rule": { "min": 1, "max": null, "increment": 1 },
      "has_components": false,
      "unit_price": 4050,
      "unit_price_measurement": {
        "measured_type": "weight",
        "quantity_value": "500.0",
        "quantity_unit": "g",
        "reference_value": 1,
        "reference_unit": "kg"
      }
    }
  ],
  "sections": {
    "cart-items": "<div id=\"shopify-section-cart-items\">...</div>"
  }
}
```

### Error Responses

| Status | Trigger | Message Format |
|---|---|---|
| 422 | Stock exceeded | `"You can't add more #{name} to the cart."` |
| 422 | Sold out | `"The product '#{name}' is already sold out."` |
| 422 | Variant not found | `"Cannot find variant"` |
| 429 | Too many failed adds | `{"status":429,"message":"Too many requests","description":"Throttled"}` + `Retry-After: 1` header |

> [!CAUTION] NEVER abort a sent cart POST. NEVER blindly retry `add.js` — it may have already succeeded. After an uncertain outcome, reconcile via `GET /cart.js`.

---

## `POST /{locale}/cart/change.js`

Changes quantity, properties, or selling_plan of **one existing** line item. Returns full cart.

### Identifying the Line Item

Use EITHER `id` OR `line` (not both):

```json
{ "id": 794864053, "quantity": 3 }
{ "id": "794864053:83503fd282b94a4737d2c95bd95db0b8", "quantity": 3 }
{ "line": 1, "quantity": 3 }
```

| `id` value | Meaning |
|---|---|
| Integer | Variant ID — matches first line item with that variant ID |
| String `"variantId:hash"` | Full line item key — matches exact line item |

| `line` value | Meaning |
|---|---|
| Integer (1-based) | Position in cart items array |

### Remove an item

```json
{ "line": 2, "quantity": 0 }
```

### Update properties (overwrites entire properties object)

```json
{ "line": 2, "properties": { "gift_wrap": "true" } }
```

### Update selling plan

```json
{ "line": 2, "quantity": 2, "selling_plan": 183638 }
{ "line": 2, "quantity": 2, "selling_plan": null }
```

> [!IMPORTANT] When specifying `selling_plan`, must use `line` (not `id`) to identify the item. Always include `quantity` (defaults to 1 if omitted).

### Error Response

```json
{ "status": "bad_request", "message": "no valid id or line parameter", "description": "no valid id or line parameter" }
```

---

## `POST /{locale}/cart/update.js`

Updates multiple items, cart note, attributes, or discounts. Returns full cart.

### Update by variant ID

```json
{ "updates": { "794864053": 2, "794864233": 0 } }
```

Setting to `0` removes the item. If variant ID matches multiple line items, only the first is updated.

### Update note and attributes

```json
{ "note": "Please gift wrap", "attributes": { "Gift wrap": "Yes" } }
```

### Apply discount code

```json
{ "discount": "SAVE10" }
{ "discount": "" }
```

> [!WARNING] Does NOT validate quantity against available inventory. Can set quantities beyond stock level.

---

## `POST /{locale}/cart/clear.js`

Sets all line item quantities to zero. Returns empty cart JSON.

> [!IMPORTANT] Does NOT remove cart `attributes` or `note`. To clear note: `update.js` with `{"note": ""}`.

---

## Bundled Section Rendering (Cart Endpoints)

Add to any cart mutation request body:

```json
{
  "sections": "cart-items,cart-footer",
  "sections_url": "/cart"
}
```

| Field | Notes |
|---|---|
| `sections` | Comma-separated section IDs, or array. Max 5 sections. |
| `sections_url` | Page URL for section rendering context. Must start with `/`. Invalid value → HTTP 400 (even if data mutation succeeded). |

Response includes `sections` key:
```json
{
  "items": [...],
  "sections": {
    "cart-items": "<div id=\"shopify-section-cart-items\">...</div>",
    "cart-icon-bubble": "<div ...>...</div>"
  }
}
```

Sections that fail to render return `null` — handle gracefully.

---

## Private Properties and Attributes

### Private line item properties
- Prefix key with `_`: `{ "properties": { "_internal_note": "do not show" } }`
- Visible in Liquid `line_item.properties` and Ajax API response — manually filter out in Liquid to hide from storefront.

### Private cart attributes
- Prefix key with `__` (double underscore): `{ "attributes": { "__tracking_id": "abc123" } }`
- NOT available via Liquid `cart.attributes` or Ajax API.
- Do not affect page rendering → better page caching.

---

## Shipping Rate Endpoints

### `POST /cart/prepare_shipping_rates.json`
Initiates calculation. Response: `null`. Provide address params: `shipping_address[zip]`, `shipping_address[country]`, `shipping_address[province]`.

### `GET /cart/async_shipping_rates.json`
Poll for calculated rates. Returns `null` if not ready yet. Preferred over sync endpoint.

### `GET /cart/shipping_rates.json`
Synchronous, subject to throttling. Not recommended — use async variant.

Shipping rate response:
```json
{
  "shipping_rates": [
    {
      "name": "Standard Shipping",
      "price": "6.00",
      "currency": null,
      "source": "shopify",
      "phone_required": false,
      "delivery_range": null
    }
  ]
}
```
