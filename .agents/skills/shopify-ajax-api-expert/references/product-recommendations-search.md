# Product, Recommendations & Predictive Search APIs

**Source:** https://shopify.dev/docs/api/ajax/reference/product.md | /predictive-search.md | /product-recommendations.md  
**Date verified:** 2026-11-08 (official .md endpoint confirmed; re-verify before Phase 4/5)

---

## Product JSON API

### `GET /{locale}/products/{handle}.js`

```js
fetch(window.Shopify.routes.root + 'products/my-product-handle.js')
  .then(r => r.json())
  .then(product => product);
```

All monetary values in customer's presentment currency. **Max 250 variants.**

### Product Response Shape

```json
{
  "id": 329678821,
  "title": "Red Rain Coat",
  "handle": "red-rain-coat",
  "description": "<p>Lorem Ipsum.</p>",
  "published_at": "2014-06-12T16:28:11-04:00",
  "created_at": "2014-06-12T16:28:13-04:00",
  "vendor": "Shopify",
  "type": "Coat",
  "tags": ["Spring"],
  "price": 12900,
  "price_min": 12900,
  "price_max": 12900,
  "available": true,
  "price_varies": false,
  "compare_at_price": null,
  "compare_at_price_min": 0,
  "compare_at_price_max": 0,
  "compare_at_price_varies": false,
  "variants": [
    {
      "id": 794864229,
      "title": "Small",
      "options": ["Small"],
      "option1": "Small",
      "option2": null,
      "option3": null,
      "price": 12900,
      "weight": 0,
      "compare_at_price": null,
      "inventory_management": "shopify",
      "available": true,
      "sku": null,
      "requires_shipping": true,
      "taxable": true,
      "barcode": "49738645",
      "requires_selling_plan": false,
      "selling_plan_allocations": [
        {
          "price": 3120,
          "compare_at_price": 3900,
          "per_delivery_price": 3120,
          "selling_plan_id": 360613,
          "selling_plan_group_id": 14699254537353206000
        }
      ]
    }
  ],
  "images": ["//cdn.shopify.com/s/files/..."],
  "featured_image": "//cdn.shopify.com/s/files/...",
  "options": [{ "name": "Size", "position": 1 }],
  "url": "/products/red-rain-coat",
  "requires_selling_plan": false,
  "selling_plan_groups": [
    {
      "id": 14699254537353206000,
      "name": "Subscribe and Save",
      "options": [{ "name": "Delivery Frequency", "position": 1, "values": ["Month", "Week"] }],
      "selling_plans": [
        {
          "id": 360613,
          "name": "Pay every month | save 20%",
          "description": "...",
          "options": [{ "name": "Delivery Frequency", "position": 1, "value": "Month" }],
          "recurring_deliveries": true
        }
      ]
    }
  ]
}
```

**Gotchas:**
- Prices are in **cents** (integers), not formatted strings.
- `compare_at_price` is `null` (not `0`) when not set.
- `compare_at_price_min` is `0` (not `null`) when no compare-at prices exist.
- Product JSON does not include metafields — use Liquid for metafield data.

---

## Predictive Search API

### JSON variant: `GET /{locale}/search/suggest.json`

```
GET /{locale}/search/suggest.json?q={query}&resources[type]=product,collection&resources[options][unavailable_products]=hide
```

| Parameter | Required | Notes |
|---|---|---|
| `q` | Yes | Search query string |
| `resources[type]` | No | Comma-sep: `product`, `page`, `article`, `collection`, `query`. Default: `query,product,collection,page` |
| `resources[limit]` | No | 1–10, default 10. Applied per `limit_scope` |
| `resources[limit_scope]` | No | `all` (default) or `each` |
| `resources[options][unavailable_products]` | No | `show`, `hide`, `last` (default) |
| `resources[options][fields]` | DEPRECATED | Will be ignored in future. Do not use. |

### JSON Response Shape

```json
{
  "resources": {
    "results": {
      "queries": [ /* query_object array */ ],
      "products": [ /* product_object array */ ],
      "collections": [ /* collection_object array */ ],
      "pages": [ /* page_object array */ ],
      "articles": [ /* article_object array */ ]
    }
  }
}
```

### Product Object in Predictive Search Response

```json
{
  "available": true,
  "compare_at_price_max": "0.00",
  "compare_at_price_min": "0.00",
  "handle": "fast-snowboard",
  "id": 123,
  "image": "https://cdn.shopify.com/s/...",
  "price": "12.00",
  "price_max": "12.00",
  "price_min": "12.00",
  "tags": ["tag1"],
  "title": "Fast Snowboard",
  "type": "Snowboard",
  "url": "/products/fast-snowboard?_pos=1&_psq=snowb&_ss=e&_v=1.0",
  "variants": [{
    "available": true,
    "compare_at_price": null,
    "id": 456,
    "price": "12.00",
    "title": "Blue",
    "url": "/products/fast-snowboard?...",
    "featured_image": { "alt": "...", "aspect_ratio": 1.5, "height": 800, "url": "...", "width": 1200 }
  }],
  "vendor": "Shopify",
  "featured_image": { "alt": "...", "aspect_ratio": 1.5, "height": 800, "url": "...", "width": 1200 }
}
```

> [!WARNING] Predictive search prices are **formatted currency strings** (e.g. `"12.00"`), NOT integers in cents. Different from product JSON and cart API.

> [!CAUTION] Do NOT render the `body` field in multi-language stores — it concatenates all translated languages together.

Variant in product_object is returned only when query matches variant-specific terms (sku, barcode, variant title). When matched, `featured_image`, `image`, and `url` reflect the matched variant.

### Query Object

```json
{ "url": "/search?q=costume&...", "text": "costume", "styled_text": "<mark>cos</mark><span>tume</span>" }
```

### Section variant: `GET /{locale}/search/suggest`

```
GET /{locale}/search/suggest?q=drill&resources[type]=product&section_id=predictive-search-results
```

Requires `section_id`. Returns rendered HTML of that section. Access results in Liquid via `predictive_search.resources.products`, `.collections`, etc.

### Error Responses

| Code | Reason |
|---|---|
| 422 | Invalid parameter |
| 417 | Unsupported buyer locale |
| 429 | Throttled; `Retry-After: 1` header |

### Limits

- Max **10 results** per resource type per request.
- Collection suggestions: primary language only (no translated content).
- Typo tolerance: enabled for products (including first letters); limited for collections/pages.

Feature detection: `<script id="shopify-features">` in `<head>` has `predictiveSearch: true/false`.

---

## Product Recommendations API

> Results can be customized by merchants via Shopify Search & Discovery app.

### JSON variant: `GET /{locale}/recommendations/products.json`

```js
fetch(window.Shopify.routes.root + 'recommendations/products.json?product_id=1234567890&limit=4&intent=related')
  .then(r => r.json())
  .then(({ products }) => products);
```

| Parameter | Required | Notes |
|---|---|---|
| `product_id` | Yes | Product ID (integer) |
| `limit` | No | 1–10, default 10 |
| `intent` | No | `related` (default) or `complementary` |

### Response Shape

```json
{
  "intent": "related",
  "products": [
    {
      "id": 35,
      "title": "Gorgeous Silk Coat",
      "handle": "gorgeous-silk-coat",
      "available": true,
      "price": 380000,
      "price_min": 380000,
      "price_max": 790000,
      "price_varies": true,
      "compare_at_price": null,
      "compare_at_price_min": 0,
      "compare_at_price_max": 0,
      "compare_at_price_varies": false,
      "variants": [ /* variant objects */ ],
      "images": [],
      "featured_image": null,
      "options": [...],
      "url": "/products/gorgeous-silk-coat?pr_choice=default&pr_prod_strat=copurchase&pr_rec_pid=35&pr_ref_pid=17&pr_seq=alternating"
    }
  ]
}
```

**Tracking URL parameters:** `pr_choice`, `pr_prod_strat`, `pr_rec_pid`, `pr_ref_pid`, `pr_seq` — used for conversion funnel reporting. Preserve these in recommendation links.

### Error Responses

| Code | Reason |
|---|---|
| 422 | Missing `product_id` or invalid `intent` value |
| 404 | Product not found or not published to Online Store channel |

### Section variant: `GET /{locale}/recommendations/products`

```
GET /{locale}/recommendations/products?product_id=12345&section_id=product-recommendations&limit=4&intent=related
```

Requires both `product_id` and `section_id`. Returns rendered HTML. Liquid access:
- `recommendations.performed?` — boolean, true when rendered via API
- `recommendations.products` — array of product objects
- `recommendations.products_count` — count
- `recommendations.intent` — `"related"` or `"complementary"`

```liquid
{%- if recommendations.performed? -%}
  {%- if recommendations.products_count > 0 -%}
    {% for product in recommendations.products %}
      <a href="{{ product.url }}">{{ product.title }}</a>
    {% endfor %}
  {%- endif -%}
{%- endif -%}
```
