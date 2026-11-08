# Liquid Core — Syntax, Types, Variables, Scope, Whitespace, Render

**Source:** https://shopify.dev/docs/api/liquid  
**Date verified:** 2026-11-08 (session facts; re-verify before Phase 3 start)

---

## Delimiters

| Delimiter | Purpose |
|---|---|
| `{{ }}` | Output (expression) |
| `{% %}` | Tag (logic, control flow) |
| `{%- -%}` | Tag with whitespace strip (both sides) |
| `{{- -}}` | Output with whitespace strip (both sides) |

Whitespace stripping removes all whitespace (spaces, tabs, newlines) between the delimiter and surrounding content.

---

## Types

| Type | Notes |
|---|---|
| String | `'single'` or `"double"` quotes. No interpolation inside literals. |
| Number | Integer or float. `1`, `3.14`. |
| Boolean | `true`, `false` (lowercase). |
| Nil | Absence of value. Outputs empty string. |
| Array | Cannot be created in Liquid; comes from objects. Iterable. |
| EmptyDrop | Returned when accessing a non-existent drop property. Falsy? No — see Truthiness below. |

---

## Truthiness (CRITICAL)

| Value | Truthy? |
|---|---|
| `true` | ✅ Yes |
| `false` | ❌ No |
| `nil` | ❌ No |
| `0` | ✅ Yes (NOT falsy — differs from many languages) |
| `""` (empty string) | ✅ Yes |
| `[]` (empty array) | ✅ Yes |
| EmptyDrop | ✅ Yes |

**Common mistake:** `{% if product.price %}` is true even when price is `0`. Use `{% if product.price > 0 %}` or `{% if product.price != nil %}`.

---

## blank, empty, nil Distinctions

| Test | Meaning |
|---|---|
| `== nil` | Variable not assigned or explicitly nil |
| `== blank` | Nil, false, empty string, or empty array/collection |
| `== empty` | Empty string, array, or hash (not nil) |

**Usage:**
```liquid
{% if product.description == blank %}No description{% endif %}
{% unless collection.products == empty %}...{% endunless %}
```

---

## Variables

```liquid
{% assign my_var = 'value' %}
{% capture block_content %}...{% endcapture %}
{% increment counter %}  {# starts at 0, increments each call, independent of assign #}
{% decrement counter %}  {# starts at -1, decrements #}
```

- `assign` creates or reassigns a variable in the current scope.
- `capture` captures rendered output into a string variable.
- `increment`/`decrement` counters are independent of `assign` variables with the same name.

---

## Operators

| Operator | Meaning |
|---|---|
| `==` | Equal |
| `!=` | Not equal |
| `>`, `<`, `>=`, `<=` | Comparison (numbers and strings) |
| `and`, `or` | Logical (not `&&`, `\|\|`) |
| `contains` | String contains substring, or array contains element |

No ternary operator. No `not` prefix — use `unless` or `== false`.

---

## Control Flow

```liquid
{% if condition %}...{% elsif condition %}...{% else %}...{% endif %}
{% unless condition %}...{% endunless %}
{% case variable %}{% when 'a' %}...{% when 'b' %}...{% else %}...{% endcase %}
```

---

## Loops

```liquid
{% for item in array %}
  {{ forloop.index }}    {# 1-based #}
  {{ forloop.index0 }}   {# 0-based #}
  {{ forloop.first }}    {# boolean #}
  {{ forloop.last }}     {# boolean #}
  {{ forloop.length }}   {# total items #}
  {{ forloop.rindex }}   {# reverse index, 1-based #}
  {{ forloop.rindex0 }}  {# reverse index, 0-based #}
  {% break %}
  {% continue %}
{% else %}
  {# rendered when array is empty or nil #}
{% endfor %}

{% for i in (1..5) %}...{% endfor %}  {# range literal #}
{% for item in array limit:3 offset:2 reversed %}...{% endfor %}
```

---

## Filters (syntax)

```liquid
{{ value | filter_name }}
{{ value | filter_name: param1, param2 }}
{{ value | filter_a | filter_b }}   {# chaining #}
```

---

## render Tag (scope isolation)

```liquid
{% render 'snippet-name' %}
{% render 'snippet-name', variable: value, other: other_value %}
{% render 'snippet-name' for array as item %}  {# loop render #}
{% render 'snippet-name' with object as variable %}  {# single object #}
```

**Key rules:**
- `render` does NOT inherit parent scope. All needed variables must be passed explicitly.
- Snippets rendered with `render` cannot access variables defined with `assign` in the parent.
- `render` does NOT support `limit`, `offset`, or `reversed` on its own — those are on the loop producing the array.
- Global Liquid objects (`product`, `cart`, `shop`, `request`, etc.) ARE available inside `render` without passing.
- `forloop` object inside a `render … for` loop refers to the render's loop, not any outer loop.

**Performance:** `render` enables Shopify to cache rendered snippets. Prefer it for reusable components.

---

## include Tag

**DEPRECATED.** Do not use. Use `render` instead. Included snippets share scope with the parent template (this was the reason for deprecation — unpredictable scope pollution).

---

## Whitespace Control

Strip whitespace with `-` inside delimiters:
```liquid
{%- for item in array -%}
  {{- item -}}
{%- endfor -%}
```

Strips all leading/trailing whitespace from the content adjacent to the delimiter.

---

## Comments

```liquid
{% comment %}This is a comment{% endcomment %}
{% # single line comment (Liquid 5) %}
```

---

## Schema Tag (Sections only)

```liquid
{% schema %}
{
  "name": "Section Name",
  "settings": [...],
  "blocks": [...],
  "presets": [...]
}
{% endschema %}
```

- Must be valid JSON.
- One per section file. Must be at the end.
- Not rendered to output.
- See `docs/specs/03-shopify-architecture.md` for Ironwood schema conventions.

---

## Performance Notes

- Avoid accessing `all_products` or large collection loops.
- Avoid metafield access in loops (N+1 pattern).
- Use `render` (not `include`) for caching benefits.
- `paginate` tag is required for iterating `collection.products` beyond 50 items.
- Liquid rendering is synchronous and server-side — no async in Liquid.
