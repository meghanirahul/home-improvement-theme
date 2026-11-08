# Section Rendering API

**Source:** https://shopify.dev/docs/api/ajax/section-rendering.md  
**Date verified:** 2026-11-08 (official .md endpoint confirmed; re-verify before Phase 3)

---

## How It Works

Append `?sections=` to any storefront page URL. Returns JSON: `{ "section-id": "<html>..." }`.

---

## Query Parameters

### Multiple sections (JSON response)

```
?sections=section-id-1,section-id-2
?sections[]=section-id-1&sections[]=section-id-2
```

- Max **5 sections** per request.
- Response: `{ "section-id-1": "<html>", "section-id-2": "<html>" }`
- Sections that fail render return `null` (HTTP 200 still returned for the request).

### Single section (HTML response)

```
?section_id=section-id
```

- Returns raw HTML of that section's rendered markup (not JSON).
- Returns HTTP `404` if section ID not found.

---

## Context Control

The URL you append parameters to determines what data the section renders with:

| URL | Section context |
|---|---|
| `/?sections=...` | Homepage / root |
| `/products/handle?sections=...` | Product page — section gets that product |
| `/collections/handle?sections=...` | Collection page — section gets that collection |
| `/cart?sections=...` | Cart page context |

```js
// Product-context section render
fetch(`/products/${handle}?sections=product-recommendations`)

// Root context
fetch(window.Shopify.routes.root + '?sections=cart-icon-bubble')

// Current page context
fetch(window.location.pathname + '?sections=section-id')
```

---

## Section IDs

| Section Type | ID Format | How to Get |
|---|---|---|
| Static sections (layout/template) | Filename without `.liquid` (e.g., `social`, `header`) | Known from filename |
| JSON template sections | Dynamic: `sections--{id}__{name}`, `template--{id}__{name}` | From `section.id` Liquid object, or extract from `id="shopify-section-[id]"` wrapper |
| Section group sections | Dynamic ID | From rendered HTML wrapper `id` attribute |

**Get section ID in Liquid:**
```liquid
<div id="section-{{ section.id }}">
  {# Use section.id for JS to reference this section in Section Rendering API #}
</div>
```

---

## Locale-Aware Requests

```js
// Always use routes.root as base
fetch(window.Shopify.routes.root + '?sections=cart-items,cart-icon-bubble')

// Or current page path (inherits locale)
fetch(window.location.pathname + '?sections=product-info')
```

---

## Response Shape

```json
{
  "main-password-header": "<div id=\"shopify-section-main-password-header\" class=\"shopify-section\">\n<!-- section content -->\n</div>",
  "sections--1234__header": "<div id=\"shopify-section-sections--1234__header\" class=\"shopify-section shopify-section-group-header-group\">\n<!-- section content -->\n</div>",
  "failed-section": null
}
```

---

## Bundled Rendering via Cart API

Cart mutation endpoints (`add.js`, `change.js`, `update.js`, `clear.js`) support bundled section rendering:

```json
{
  "items": [...],
  "sections": "cart-items,cart-footer",
  "sections_url": "/cart"
}
```

Returns the mutation result plus a `sections` key with rendered HTML:
```json
{
  "items": [...],
  "sections": {
    "cart-items": "<div ...>...</div>",
    "cart-footer": "<div ...>...</div>"
  }
}
```

> [!WARNING] An invalid `sections_url` (not starting with `/`) returns HTTP 400 for the **entire request** — even if the cart mutation already succeeded server-side.

---

## Error Handling

```js
fetch(window.Shopify.routes.root + '?sections=section-a,section-b')
  .then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  })
  .then(sections => {
    // sections['section-a'] may be null if that section failed
    const html = sections['section-a'];
    if (html == null) {
      console.warn('section-a failed to render');
      return;
    }
    document.querySelector('#section-a-container').innerHTML = html;
  });
```

---

## Gotchas

1. **Cannot override section settings** via Section Rendering API — sections render with their current merchant-configured settings.
2. **Dynamic section IDs** (from JSON templates) change per theme installation — do not hardcode them. Read from `section.id` or the DOM `id` attribute.
3. **5-section limit** — requesting more than 5 sections in one call results in an error.
4. **`section_id` returns 404** when not found; `sections` returns `null` per failed section with HTTP 200.
5. **Any query params for the target page** (e.g. `?q=drill` on search) are also respected for section rendering context.
