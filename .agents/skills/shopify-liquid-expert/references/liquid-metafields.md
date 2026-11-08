# Liquid Metafields & Metaobjects — Reference

**Source:** https://shopify.dev/docs/api/liquid/objects/metafield | /objects/metaobject  
**Date verified:** 2026-11-08 (web search + subagent retrieval; re-verify before Phase 6)

> [!IMPORTANT] Project metafield definitions (namespaces, keys, types for home improvement industry) are deferred to `docs/specs/METAFIELDS.md` (Phase 6). This file holds platform syntax and type-mapping facts only.

---

## Metafield Access Syntax

```liquid
{# Returns metafield drop (object) #}
{{ product.metafields.namespace.key }}

{# Returns the actual typed value #}
{{ product.metafields.namespace.key.value }}

{# Bracket notation — required for keys that collide with Liquid filter names #}
{{ product.metafields.custom['size'].value }}
{{ product.metafields.custom['first'].value }}
```

**Always nil-check before accessing `.value`:**
```liquid
{% if product.metafields.custom.material %}
  {{ product.metafields.custom.material.value }}
{% endif %}
```

---

## Objects That Support Metafields

| Object | Access Pattern |
|---|---|
| `product` | `product.metafields.namespace.key` |
| `variant` | `variant.metafields.namespace.key` |
| `collection` | `collection.metafields.namespace.key` |
| `page` | `page.metafields.namespace.key` |
| `article` | `article.metafields.namespace.key` |
| `blog` | `blog.metafields.namespace.key` |
| `shop` | `shop.metafields.namespace.key` |
| `customer` | `customer.metafields.namespace.key` (customers context only) |
| `order` | `order.metafields.namespace.key` (order status page only) |

---

## Metafield Object Properties

| Property | Type | Notes |
|---|---|---|
| `.value` | varies | Actual stored data; type depends on metafield definition type |
| `.type` | String | Type code (e.g. `"single_line_text_field"`) |
| `.list?` | Boolean | `true` if the definition is a list type |
| `.key` | String | The key string |
| `.namespace` | String | The namespace string |

---

## Type-to-Value Mapping

| Metafield Type | `.value` Returns | Usage |
|---|---|---|
| `single_line_text_field` | String | `{{ mf.value }}` |
| `multi_line_text_field` | String (with newlines) | `{{ mf.value \| newline_to_br }}` |
| `rich_text_field` | HTML String | `{{ mf.value }}` |
| `number_integer` | Integer | `{{ mf.value }}`, math ops |
| `number_decimal` | Decimal | `{{ mf.value \| round: 2 }}` |
| `boolean` | Boolean | `{% if mf.value %}` |
| `date` | Date string | `{{ mf.value \| date: '%B %d, %Y' }}` |
| `date_time` | DateTime string | `{{ mf.value \| date: '%B %d, %Y %H:%M' }}` |
| `url` | String | `{{ mf.value }}` |
| `color` | Color object | `{{ mf.value \| color_to_rgb }}` |
| `weight` | Measurement object | `.value` (number), `.unit` (string) |
| `volume` | Measurement object | `.value`, `.unit` |
| `dimension` | Measurement object | `.value`, `.unit` |
| `rating` | Rating object | `.value`, `.scale_min`, `.scale_max` |
| `json` | Hash or Array (pre-parsed) | `{{ mf.value.key }}` or `{% for item in mf.value %}` |
| `product_reference` | `product` object | `{{ mf.value.title }}`, `{{ mf.value.url }}` |
| `variant_reference` | `variant` object | `{{ mf.value.title }}` |
| `page_reference` | `page` object | `{{ mf.value.title }}` |
| `collection_reference` | `collection` object | `{{ mf.value.title }}` |
| `file_reference` | Image/Video/File object | `{{ mf.value \| image_url: width: 400 \| image_tag }}` |
| `metaobject_reference` | `metaobject` | `{{ mf.value.system.handle }}` |
| `list.*` (any list type) | Array | `{% for item in mf.value %}` |

### List Length Gotcha

- **Reference lists** (`list.product_reference`, etc.): use `.count` → `mf.value.count`
- **Non-reference lists** (`list.single_line_text_field`, etc.): use `.size` via filter → `mf.value | size`

---

## List Metafield Pattern

```liquid
{% if product.metafields.custom.related_materials %}
  {% assign materials = product.metafields.custom.related_materials.value %}
  {# list.single_line_text_field — use size filter #}
  {% if materials.size > 0 %}
    <ul>
      {% for material in materials %}
        <li>{{ material }}</li>
      {% endfor %}
    </ul>
  {% endif %}
{% endif %}
```

---

## `metaobject` Object

Access via metafield reference or `metaobjects[type]` global.

| Property | Type | Notes |
|---|---|---|
| `metaobject.system` | Object | `.type`, `.handle`, `.id`, `.url` |
| `metaobject.system.type` | String | Metaobject type (definition handle) |
| `metaobject.system.handle` | String | Unique handle |
| `metaobject.system.url` | String | Metaobject detail URL (if template exists) |
| `metaobject[field_key]` | varies | Direct field access — returns the field value |

**Direct field access pattern:**
```liquid
{% assign spec = product.metafields.custom.spec_sheet.value %}
{# spec is a metaobject reference #}
<p>Wattage: {{ spec.wattage }}</p>
<p>Material: {{ spec.material }}</p>
```

---

## Dynamic Sources ($ prefix in schema)

Dynamic sources allow merchant-configured field connections in the Theme Editor.

```json
{
  "type": "text",
  "id": "product_title",
  "label": "Product title",
  "default": "",
  "source": "product.title"
}
```

Schema setting types that support dynamic sources include `text`, `richtext`, `url`, `image_picker`, and others. Prefix setting IDs with `$` for compatibility:

```liquid
{# When section.settings.product_title is connected to a dynamic source,
   Shopify resolves it automatically — no special Liquid syntax needed #}
{{ section.settings.product_title }}
```

**Rules:**
- Dynamic sources are configured by merchants in the Theme Editor, not in Liquid.
- Not all setting types support dynamic sources — check Shopify docs for the current list.
- Fallback: when no dynamic source is connected, the static setting value is used.
- See `docs/specs/03-shopify-architecture.md` SHP-014 for Ironwood dynamic source requirements.

---

## Metafield Gotchas

1. **Nil access crash** — `product.metafields.ns.key.value` throws if the metafield is nil. Always `{% if product.metafields.ns.key %}` first.
2. **Bracket notation required** for keys named `size`, `first`, `last` — these collide with Liquid filter names.
3. **json type** — `.value` is already parsed as a Hash/Array in Liquid (not a JSON string). Use `mf.value.key` directly.
4. **file_reference** — `.value` is an image/video object; use `image_url` + `image_tag` on it, not on a string URL.
5. **Metaobject fields** — accessed as `metaobject.field_key` (not `.fields.field_key`); UNVERIFIED — verify exact accessor syntax on shopify.dev before Phase 6 implementation.
6. **Avoid metafield access in loops** — each `variant.metafields.ns.key` inside a `for variants` loop is an N+1 render pattern. Access only needed metafields outside loops when possible.
