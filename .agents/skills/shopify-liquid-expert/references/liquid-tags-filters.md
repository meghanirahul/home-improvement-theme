# Liquid Tags & Filters — Tier 1 Reference

**Source:** https://shopify.dev/docs/api/liquid/tags | /filters  
**Date verified:** 2026-11-08 (web search + subagent retrieval; re-verify before Phase 3)

---

## `render` Tag

```liquid
{% render 'snippet-name' %}
{% render 'snippet-name', variable: value, other: other_value %}
{% render 'snippet-name' with object %}
{% render 'snippet-name' with object as alias %}
{% render 'snippet-name' for array as item %}
```

**Scope isolation:** Parent template variables are NOT available inside `render`. Must be passed explicitly.  
**Exception:** Global objects (`shop`, `cart`, `request`, `routes`, `settings`, etc.) are always available.  
**Loop render:** `{% render 'card' for products as product %}` — more efficient than explicit `for` + `render`; `forloop` object auto-available inside.  
**Cannot nest:** A snippet rendered via `render` cannot itself use `render` for further snippet nesting UNVERIFIED — verify on shopify.dev.  
**Replaces:** `include` (deprecated, shares parent scope — do not use).

---

## `paginate` Tag

```liquid
{% paginate collection.products by 12 %}
  {% for product in collection.products %}...{% endfor %}
  {{ paginate | default_pagination }}
{% endpaginate %}

{% paginate collection.products by 24, window_size: 5 %}
```

- `by <limit>`: items per page. Max: **250**.
- `window_size: <n>`: visible page number links in `default_pagination`.
- Required for iterating beyond 50 items on any collection/array.
- Paginatable: `collection.products`, `blog.articles`, `search.results`, metaobject lists.
- `paginate` object is available inside the block — see `liquid-objects.md`.

---

## `form` Tag

See `liquid-forms.md` for complete reference. Summary:

```liquid
{% form 'type' [, object] [, attribute: value, ...] %}
  {{ form.errors | default_errors }}
  {% if form.posted_successfully? %}...{% endif %}
{% endform %}
```

Auto-generates: `action`, `method="post"`, `accept-charset="UTF-8"`, hidden `form_type`, hidden `utf8`.

---

## `section` / `sections` Tags

```liquid
{% section 'section-name' %}    {# static section — always present, cannot be reordered #}
{% sections 'group-name' %}     {# section group — Sections Everywhere, merchant-editable #}
```

---

## `layout` Tag

```liquid
{% layout 'theme' %}    {# default #}
{% layout none %}       {# no layout wrapper — useful for Section Rendering API requests #}
```

Must be at top of template file. Does not apply inside snippets or sections.

---

## `schema` Tag

One per section file, valid JSON only, conventionally at the bottom. See `shopify-section-author` SKILL.md for full schema structure reference.

---

## `image_url` Filter

```liquid
{{ image | image_url: width: <int> }}
{{ image | image_url: width: <int>, height: <int>, crop: '<string>', format: '<string>' }}
```

| Parameter | Values | Notes |
|---|---|---|
| `width` | Integer (px) | Required for optimization. Auto-scales height if only width supplied |
| `height` | Integer (px) | Combined with `width` bounds image |
| `crop` | `'center'`(default), `'top'`, `'bottom'`, `'left'`, `'right'` | How to crop when aspect differs |
| `format` | `'auto'`(recommended), `'jpg'`, `'pjpg'`, `'png'`, `'webp'`, `'avif'` | `'auto'` serves WebP/AVIF based on browser |

Always supply at least `width`. Chain with `image_tag` for complete `<img>` output.

---

## `image_tag` Filter

```liquid
{{ image_url_string | image_tag: attr: value, ... }}
```

| Parameter | Type | Notes |
|---|---|---|
| `alt` | String | Alt text; falls back to admin-set alt if omitted |
| `class` | String | CSS class(es) |
| `style` | String | Inline CSS; Shopify auto-sets `object-position` for focal point |
| `id` | String | HTML `id` |
| `loading` | `'lazy'` / `'eager'` | Auto-applies `lazy` for sections past #3 |
| `fetchpriority` | `'high'` / `'low'` / `'auto'` | Use `'high'` for LCP images |
| `preload` | Boolean | `true` = early hints HTTP link preload (use for LCP hero) |
| `widths` | String | Comma-separated px widths for `srcset` generation |
| `sizes` | String | CSS media conditions for `sizes` attribute |
| `width` / `height` | Integer | Override auto-extracted HTML dimensions |

Auto-sets `width` and `height` attributes to prevent CLS. Shopify CDN generates srcset variants on the fly.

**LCP hero pattern:**
```liquid
{{ section.settings.hero_image
  | image_url: width: 2000
  | image_tag:
    widths: '375, 750, 1100, 1500, 2000',
    sizes: '100vw',
    loading: 'eager',
    fetchpriority: 'high',
    preload: true,
    alt: section.settings.hero_image.alt | escape,
    class: 'hero__image'
}}
```

**Product card pattern:**
```liquid
{{ product.featured_image
  | image_url: width: 800
  | image_tag:
    widths: '300, 450, 600, 800',
    sizes: '(min-width: 1200px) 25vw, (min-width: 750px) 33vw, 50vw',
    loading: 'lazy',
    alt: product.title | escape
}}
```

---

## `json` Filter

```liquid
{{ variable | json }}
```

| Input | JSON output |
|---|---|
| nil / non-existent | `null` |
| Object with nil properties | `"prop": null` |
| Array with nil elements | `[1, null, 3]` |
| Empty string `""` | `""` (NOT null) |
| Any Liquid object | Serialized JSON string |

- No parameters.
- Safe for embedding in `<script>` tags.
- Use `compact` before `json` to strip nil from arrays: `{{ arr | compact | json }}`
- `nil` → `null` and `""` → `""` are DIFFERENT.

---

## Money Filters

Prices stored as **cents** (integers). Money filters use the store's currency format settings.

| Filter | Input 1000 → Output | Notes |
|---|---|---|
| `money` | `$10.00` | Store's "HTML without currency" format |
| `money_with_currency` | `$10.00 USD` | Appends ISO code |
| `money_without_currency` | `10.00` | Number only, no symbol |
| `money_without_trailing_zeros` | `$10` (but `$10.50` for 1050) | Strips `.00` for whole numbers |

**Never manually format prices in JS.** Always use Liquid money filters for display.

---

## `t` (Translation) Filter

```liquid
{{ 'locale.key' | t }}
{{ 'locale.key' | t: variable: value }}
{{ 'locale.key' | t: count: number }}
```

- Looks up dot-notation key in `locales/<locale>.json`.
- Fallback: default locale → `translation missing: en.key` (error marker).
- **Interpolation:** Use `{{ variable }}` syntax in locale JSON value strings.
- **Pluralization:** `count:` param triggers CLDR plural keys: `zero`, `one`, `two`, `few`, `many`, `other`.
- Combined: `{{ 'cart.count' | t: count: cart.item_count }}` with plural locale key.

---

## `url_for_type` / `url_for_vendor` Filters

```liquid
{{ 'Power Tools' | url_for_type }}     → /collections/types?q=Power+Tools
{{ 'DeWalt' | url_for_vendor }}        → /collections/vendors?q=DeWalt
```

Both URL-encode the value. Can chain `| sort_by: 'price-ascending'`.

---

## `within` Filter

```liquid
{{ product.url | within: collection }}
```

Outputs collection-scoped product URL: `/collections/handle/products/product-handle`.  
Enables `collection` object on the product template for "Back to [collection]" links.  
**SEO note:** Creates secondary URL — ensure canonical tags point to primary product URL.

---

## Key Array Filters (Liquid standard)

| Filter | Signature | Notes |
|---|---|---|
| `map` | `array \| map: 'property'` | Extract property values into new array |
| `where` | `array \| where: 'prop', 'val'` | Filter array by property |
| `compact` | `array \| compact` | Remove nil values |
| `first` / `last` | `array \| first` | First/last element |
| `size` | `array \| size` | Count (also works on strings) |
| `join` | `array \| join: ', '` | Concatenate with separator |
| `sort` | `array \| sort: 'property'` | Sort (case-sensitive) |
| `uniq` | `array \| uniq` | Remove duplicates |

---

## `default` Filter

```liquid
{{ variable | default: 'fallback' }}
```

Returns fallback when variable is nil, false, or empty. Does NOT trigger on `0` or `""` — those are truthy/non-nil.  
To use `0` as a fallback trigger, use: `{% if variable == nil %}`.

---

## `default_errors` Filter

```liquid
{{ form.errors | default_errors }}
```

Renders Shopify's standard error markup from a form's `errors` object. Use inside `{% form %}` blocks.

---

## `default_pagination` Filter

```liquid
{{ paginate | default_pagination }}
{{ paginate | default_pagination, anchor: '#products' }}
```

Renders Shopify's standard pagination links. Use inside `{% paginate %}` blocks.

---

## `placeholder_svg_tag` Filter

```liquid
{{ 'product-1' | placeholder_svg_tag }}
{{ 'product-1' | placeholder_svg_tag: 'placeholder-class' }}
```

Renders SVG placeholder for missing product/collection images. Options: `product-1` through `product-6`, `collection-1` through `collection-6`, `lifestyle-1`, `lifestyle-2`, `image`. Used when `image == blank`.

---

## `asset_url` Filter

```liquid
{{ 'component--dialog.js' | asset_url | script_tag }}
{{ 'section--hero.css' | asset_url | stylesheet_tag }}
```

Generates CDN URL for files in `assets/`. Note: `assets/` is flat (no subdirectories — Shopify constraint). Use prefix-based naming per ADR-002.
