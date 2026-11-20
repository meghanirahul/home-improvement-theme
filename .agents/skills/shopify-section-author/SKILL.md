---
name: shopify-section-author
description: "Author a Shopify OS 2.0 section correctly: schema, blocks, settings, Liquid, locale keys, app block support. Scope: structure and schema only — defer to shopify-liquid-expert for Liquid platform facts."
---

# Shopify Section Author Skill

## Before Writing

1. Read `docs/specs/03-shopify-architecture.md` (SHP-001–041) for architecture rules.
2. Read `docs/specs/04-css-design-tokens.md` (CSS-001–019) for token usage.
3. Identify the section's: Liquid responsibility, data requirements, global/local settings, token dependencies, styling ownership, JS component, locale keys, a11y requirements, responsive behaviour, Theme Editor lifecycle.

## Section File Checklist

**Liquid template:**
- [ ] Uses `render` not `include`
- [ ] Uses `image_url` + `image_tag` for all images
- [ ] No hard-coded store-specific data (handles, IDs, currencies)
- [ ] All customer-facing text via `{{ 'key' | t }}`
- [ ] Semantic HTML with correct heading hierarchy
- [ ] Accessible forms and controls

**Schema:**
- [ ] `{% schema %}` block with `name`, `class`, `tag` where appropriate
- [ ] Merchant-facing labels (not internal names)
- [ ] Sensible defaults for all settings
- [ ] At least one preset defined
- [ ] Blocks array defined where content is repeatable
- [ ] Dynamic sources (`$`) applied to compatible settings
- [ ] App blocks supported where product/featured-product section

**Styles:**
- [ ] Section-specific CSS in `section--{name}.css` or scoped to section class
- [ ] No new hard-coded values — consume `--color-*`, `--font-*`, `--motion-*` tokens

**Locale keys:**
- [ ] All new strings added to `locales/en.default.json`
- [ ] Schema labels use `t:` translation references

## Integration Check
- [ ] Section works when adjacent sections change their colour scheme
- [ ] Section handles empty/missing content gracefully (no broken render)
- [ ] JS component (if any) follows `web-components.md` checklist
