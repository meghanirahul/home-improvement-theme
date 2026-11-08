---
name: "shopify-liquid-expert"
description: "Activate for any Liquid template work: writing or reviewing sections, snippets, templates, layout files, Liquid syntax, objects, tags, filters, forms, metafields, metaobjects, or dynamic sources."
---

# Shopify Liquid Expert

## Purpose
Provide verified Shopify Liquid platform facts for Ironwood theme development. Covers syntax, all Tier-1 objects, tags, filters, forms, and metafields. Project design decisions (token names, locale key structure, section schemas) live in `docs/specs/` — this skill holds platform facts only.

## Activation
Activate when writing or reviewing: `.liquid` files, section schemas, snippet renders, template JSON files, `config/settings_schema.json`, `locales/*.json`, or any Liquid expression.

## Workflow

1. **Identify the platform question** — object property? filter signature? tag syntax? form type? metafield access?
2. **Consult reference files** (in order):
   - `references/liquid-core.md` — syntax, types, truthiness, scope, whitespace, render isolation
   - `references/liquid-objects.md` — Tier 1 objects (product, variant, collection, cart, image, etc.)
   - `references/liquid-tags-filters.md` — Tier 1 tags and filters
   - `references/liquid-forms.md` — form tag types, form object, errors, posted_successfully?
   - `references/liquid-metafields.md` — metafields, metaobjects, dynamic sources
   - `references/liquid-index.md` — Tier 0 name index (all objects, tags, filters)
3. **Check project specs** for design decisions:
   - `docs/specs/03-shopify-architecture.md` — architecture patterns (SHP-001–041)
   - `docs/specs/04-css-design-tokens.md` — token usage
   - `.agents/rules/liquid-sections-blocks.md` — per-file checklist
4. **Apply** the fact. If a property or behaviour is not in references and not on shopify.dev, mark it UNVERIFIED.

## Decision Guidelines

- **render vs include**: Always `render`. `include` is deprecated.
- **image_url + image_tag**: Use these filters for all images. Never construct image URLs manually.
- **Truthiness**: In Liquid, `nil` and `false` are falsy; `0`, `""`, `[]` are **truthy**.
- **blank vs empty vs nil**: `blank` = nil or empty string or empty array; `empty` = empty string/array/hash; `nil` = not assigned. See `liquid-core.md`.
- **render scope isolation**: `render` does not inherit the parent scope. Pass variables explicitly with `render 'snippet', var: value`.
- **metafield access**: `product.metafields.namespace.key` returns the metafield object; `.value` returns the typed value. Access context matters (see `liquid-metafields.md`).
- **json filter**: Outputs valid JSON. `nil` → `null`. Objects → JSON object. Use for passing data to JS via `data-*` attributes. Never trust the output type without reading the spec.
- **money filters**: Use `money`, `money_with_currency`, etc. Never manually format prices in JS. See `liquid-tags-filters.md`.
- **Locale keys**: All customer-facing strings via `{{ 'key' | t }}`. See `docs/specs/03-shopify-architecture.md` SHP-020.
- **Dynamic sources**: Use `$` prefix in schema settings for merchant-connectable data. See `liquid-metafields.md`.

## Prohibited Approaches

- Do NOT use `include` (deprecated).
- Do NOT construct Shopify CDN image URLs manually.
- Do NOT hard-code variant IDs, product handles, collection handles, or store-specific data.
- Do NOT access Admin API data in Liquid.
- Do NOT invent object properties — verify on shopify.dev before using.
- Do NOT restate project design decisions (storage keys, token names, section schema structure) — point to specs instead.

## Common Mistakes

1. **Assuming `0` is falsy** — it's truthy in Liquid. Use `!= 0` or `> 0`.
2. **Using `.value` on a nil metafield** — always nil-check the metafield object first.
3. **render scope leak** — variables from the parent template are NOT available inside `render` unless explicitly passed.
4. **`forloop.index` starts at 1** — use `forloop.index0` for zero-based.
5. **`selected_or_first_available_variant` vs `selected_variant`** — `selected_variant` is nil if no variant is selected via URL param; use the former for safe default.

## Official Links

- Liquid reference: https://shopify.dev/docs/api/liquid
- Objects index: https://shopify.dev/docs/api/liquid/objects
- Filters index: https://shopify.dev/docs/api/liquid/filters
- Tags index: https://shopify.dev/docs/api/liquid/tags
- form tag: https://shopify.dev/docs/api/liquid/tags/form
- metafield object: https://shopify.dev/docs/api/liquid/objects/metafield

## References in This Skill

| File | Contents |
|---|---|
| `references/liquid-index.md` | Tier 0: all object, filter, tag names with doc URLs |
| `references/liquid-core.md` | Syntax, types, variables, operators, truthiness, scope, whitespace, render |
| `references/liquid-objects.md` | Tier 1 objects: product, variant, collection, cart, line_item, image, section, block, shop, customer, routes, request, paginate, filter |
| `references/liquid-tags-filters.md` | Tier 1 tags and filters: render, paginate, form, schema, image_url, image_tag, json, money, t, url_for_type, within |
| `references/liquid-forms.md` | All form types, form object properties, error handling, posted_successfully? |
| `references/liquid-metafields.md` | Metafield/metaobject access, type-to-value mapping, dynamic sources |
