---
trigger: glob
globs: "sections/**/*.liquid, blocks/**/*.liquid, snippets/**/*.liquid, templates/**, layout/**/*.liquid"
description: "Liquid, section schemas, blocks, app blocks, presets, dynamic sources."
---

# Liquid, Sections & Blocks Checklist

**Full spec:** `docs/specs/03-shopify-architecture.md`

## Liquid Patterns
- Use `render` not `include` (deprecated) [SHP-003]
- Use `image_url` + `image_tag` filters (not legacy) [SHP-003]
- No nested product/variant loops; no excessive metafield access in loops [SHP-003]
- No hard-coded variant IDs, handles, currencies, or store-specific data [SHP-004]
- All customer-facing text via `{{ 'key' | t }}` locale keys [SHP-005]
- Semantic HTML; accessible form markup [SHP-005]

## Section/Block Schema
- Every section: valid `{% schema %}`, merchant labels, sensible defaults, presets, appropriate blocks [PRD-025]
- Use dynamic sources (`$` prefix) where compatible [SHP-014]
- Section settings must not duplicate global theme settings [SHP-016]
- Block schemas for reusable content blocks [SHP-013]
- Schema labels use `t:` translation references where Shopify supports them [SHP-020]

## Theme Editor Lifecycle
- Handle `shopify:section:load`, `shopify:section:unload`, `shopify:section:reorder`, `shopify:block:select`, `shopify:block:deselect` in associated JS [SHP-022]
- Avoid duplicate listeners/init on editor section reload [SHP-023]
- Editor preview must behave correctly [PRD-025]

## App Blocks
- Main product section and featured product section must support app blocks [SHP-025]
- Missing app blocks must not break the page [SHP-028]
- App insertion points visually consistent; merchant-rearrangeable [SHP-028]

## Prohibited
- `include` tag [SHP-003]
- `config/markets.json` in Theme Store package [TS-003]
- Checkout modification via unsupported theme code [SHP-029]

## Skill Reference
For Liquid platform facts (objects, filters, tags, forms, metafields): activate `shopify-liquid-expert`.
