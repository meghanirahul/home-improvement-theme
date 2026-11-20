---
trigger: glob
globs: "config/*.json, locales/*.json"
description: "settings_schema.json, settings_data.json, translation keys, schema translations, config hierarchy."
---

# Settings & Locales Checklist

**Full spec:** `docs/specs/03-shopify-architecture.md` (SHP-011–021)

## Config Files
- `config/settings_schema.json` — global theme configuration [SHP-011]
- `config/settings_data.json` — defaults and stored settings [SHP-012]
- Separate global settings from local section settings [SHP-016]
- Do not duplicate global design options in every section [SHP-016]
- Settings hierarchy: platform > global > colour schemes > section > block > responsive [SHP-017]
- Unset local setting → fall back gracefully to global token/default [SHP-018]
- No contradictory settings; no repeated controls with same function [SHP-018]

## Locale Files
- `locales/en.default.json` — all customer-facing interface text [SHP-019]
- Required key groups: global, header, navigation, search, product, variants, cart, collection, filters, sorting, forms, accessibility, notifications, errors, pagination, footer, theme settings/schema labels [SHP-019]
- Use `{{ 'key' | t }}` consistently [SHP-020]
- Schema labels use `t:` translation references in section/block schemas [SHP-020]
- Do not hard-code customer-facing text in Liquid or JS when it should be localised [SHP-021]
- Expose translated strings to JS via `data-*` attributes or theme translation object [SHP-021]
- Support pluralisation and interpolation correctly [SHP-021]
- All JSON files must remain valid [SHP-021]

## Global Settings → CSS Tokens
- All global settings must be reflected as CSS variables [CSS-019]
- Changing a global setting must visibly update styles without manual CSS edits (Phase 1 gate) [RDM-007]

## International / Markets
- Use Shopify `localization` Liquid object and native localization form [SHP-034]
- Do not assume merchant has enabled all available markets or languages [SHP-035]

## Skill Reference
For metafield access syntax, type mapping, and dynamic sources: activate `shopify-liquid-expert` (references/liquid-metafields.md).
For metafield-to-UI pipeline and type conversion: activate `shopify-data-flow-state-expert`.
