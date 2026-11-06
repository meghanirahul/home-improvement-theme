# 03 — Shopify Architecture

**Purpose:** Shopify OS 2.0 architecture, file structure, Liquid patterns, section/block/schema/locale conventions, app block compatibility, platform restrictions. Read before creating any Liquid, JSON template, section, snippet, or config file.
**Sources:** S1§8, S2§4–9, S5§4–5
**ID prefix:** SHP

---

## Core Architecture Principles

- [SHP-001] [S1§8] Native Shopify theme only. Liquid, JSON templates, Sections Everywhere (OS 2.0), Ajax Cart API, Section Rendering API. No headless, no backend, no paid-app dependency.
- [SHP-002] [S1§8] Modular Liquid architecture. JSON templates. Reusable snippets. Reusable theme blocks where appropriate. Global settings. Localisation files. Native product/cart functionality. App block compatibility. Dynamic source compatibility. Shopify-native recommendations.
- [SHP-003] [S1§8] Use `render` over deprecated `include`. Use current image filters: `image_url`, `image_tag`. Avoid unnecessary global Liquid loops, nested product/variant loops, excessive metafield access in loops, duplicated rendering logic.
- [SHP-004] [S1§8] Never rely on hard-coded variant IDs, product handles, collection handles, currencies, or store-specific data.
- [SHP-005] [S1§8] Use translation keys for all customer-facing interface text. Semantic HTML. Accessible form markup.

## File Architecture

- [SHP-006] [S2§7] OS 2.0 directories: `assets/`, `blocks/`, `config/`, `layout/`, `locales/`, `sections/`, `snippets/`, `templates/`.
- [SHP-007] [S2§7] `assets/` is flat (no subfolders — Shopify platform constraint). Use prefix-based naming. See ADR-002 for flat-naming scheme.
- [SHP-008] [S2§7] Maintain clear separation: storefront rendering, data presentation, configuration, interactive behaviour, global styling, component styling, localisation, theme settings.
- [SHP-009] [S2§7] Implement reusable section groups where appropriate.
- [SHP-010] [S2§7] Do not build a custom architecture conflicting with the native Shopify theme system.

## Configuration Files

- [SHP-011] [S2§5] `config/settings_schema.json` — global theme configuration.
- [SHP-012] [S2§5] `config/settings_data.json` — defaults and stored settings.
- [SHP-013] [S2§5] Section schemas for section-level settings. Block schemas for reusable content blocks.
- [SHP-014] [S2§5] Dynamic sources for compatible merchant data.
- [SHP-015] [S2§5] Shopify metafields/metaobjects for structured product information.
- [SHP-016] [S2§5] Separate global from local section settings. Do not duplicate global design options in every section. Use sensible defaults, validate all configuration structures.

## Settings Hierarchy

- [SHP-017] [S2§8] Configuration priority: (1) Shopify native platform behaviour (2) global theme settings (3) global colour schemes & tokens (4) section-specific settings (5) block-specific settings (6) responsive component-specific where needed.
- [SHP-018] [S2§8] Local setting overrides global default only when explicitly set. Unset → fall back gracefully to global token/default. No contradictory settings, no repeated controls with same function.

## Localisation

- [SHP-019] [S2§5] `locales/en.default.json` — complete localisation framework. Translation keys for: global interface, header, navigation, search, product, product variants, cart, collection, filters, sorting, forms, accessibility, notifications, errors, pagination, footer, theme settings/schema labels.
- [SHP-020] [S2§5] Use `{{ 'key' | t }}` consistently. Translation references in section/block schemas where Shopify supports it.
- [SHP-021] [S2§5] Do not hard-code customer-facing text in Liquid or JS when localised. For JS, expose strings via `data-*` attributes or dedicated theme translation object from locale keys. Support pluralisation and interpolation. Keep JSON files valid.

## Shopify Theme Editor Lifecycle

- [SHP-022] [S2§4] Web Components must handle: `shopify:section:load`, `shopify:section:unload`, `shopify:section:reorder`, `shopify:block:select`, `shopify:block:deselect`.
- [SHP-023] [S2§4] Avoid duplicate listeners and duplicate initialisation when editor reloads a section. Implement correct cleanup when elements removed.
- [SHP-024] [S1§7] Every section: valid schema, useful merchant-facing labels, sensible defaults, presets, appropriate blocks. Support dynamic sources. Sections addable/removable/reorderable/configurable. Editor preview correct.

## Required Theme Store Sections/Templates

- [SHP-025] [S5§4] JSON templates for supported page types. Header and footer section groups. Sections Everywhere compatibility. Custom Liquid on applicable templates. Custom Liquid insertion blocks. App blocks in main product section and featured product section. Modular main product section blocks. Merchant-editable product info. Dynamic sources. Theme app extension compatibility. Theme block compatibility. Gift card recipient functionality. Required product buying features. Password page functionality.
- [SHP-026] [S5§4] Product info (vendor, price, description, primary elements) independently configurable through appropriate product section blocks.

## App Ecosystem Compatibility

- [SHP-027] [S5§5] Support: app blocks, app embeds, theme blocks, Custom Liquid insertion points, product page app integrations, reviews/ratings, subscriptions, search apps, product info apps, cart-related app integrations.
- [SHP-028] [S5§5] Never hard-code integration with a specific paid app. App blocks render without breaking surrounding design. Missing app blocks do not break page. App insertion points visually consistent; merchant-rearrangeable.

## Platform Restrictions

- [SHP-029] [S5§4] Do not: modify Shopify checkout via unsupported theme code; recreate Shopify Admin features; interfere with Theme Editor; use unsupported private APIs; embed Admin API credentials in storefront JS; implement external-backend-dependent features without architectural approval; depend on third-party apps for core functionality; create incomplete app-like functionality prohibited by Theme Store rules; include `config/markets.json` in Theme Store submission package; introduce unsupported third-party scripts/libraries.
- [SHP-030] [S1§9] Important restrictions: no paid-app dependency for core functionality; no incomplete app-like features needing external API; no fake stock levels/countdowns/scarcity/visitor counters; no checkout branding modification; no Theme Editor/Admin interference; no external designer marketing/affiliate links; proper rights for all third-party libs/assets.

## Theme Store Required Features Checklist

- [SHP-031] [S1§9] Must implement and verify: Sections Everywhere/OS 2.0, discount presentation, accelerated checkout (product page + cart page), native faceted search filtering, gift card template, image focal point support, social sharing image, country/currency selection, language selection, multi-level navigation, newsletter forms, product pickup availability, related product recommendations, complementary product recommendations, rich product media, predictive search, selling plans/cart display, Shop Pay Installments where applicable, unit pricing, variant images, Follow on Shop, required customer account component.
- [SHP-032] [S1§9] No fake versions of native Shopify functionality. Use official documentation for each feature.

## Shopify Markets & Internationalisation

- [SHP-033] [S5§7] Support: multiple languages, multiple currencies, country selection, language selection, localised URLs, localised interface strings, currency-aware price formatting, market-specific product info where available, locale-specific search, responsive selector interfaces.
- [SHP-034] [S5§7] Use Shopify `localization` Liquid object and native localization form. Never manually convert prices in JS. Proper country/language changing via Shopify platform. Provide translated schema labels and interface strings.
- [SHP-035] [S5§7] Do not assume merchant has enabled all available markets or languages.

## Architecture Quality / Maintainability

- [SHP-036] [S2§9] Before implementing a feature, identify: Liquid responsibility, data requirements, global/local settings, design token dependencies, styling ownership, JS component, localisation keys, accessibility requirements, responsive behaviour, Theme Editor lifecycle.
- [SHP-037] [S2§9] Clear dependency structure. No circular dependencies. No sections dependent on one enormous global JS controller. No unnecessary abstractions or over-engineered component system.

## Prohibited Patterns (JS)

- [SHP-038] [S1§8] Avoid: one giant JS file, one massive CSS file, hard-coded inline styles, global selectors damaging unrelated sections, unnecessary third-party dependencies, deprecated Shopify APIs, unnecessary external requests, fake interactive controls, dummy ATC functionality, placeholder buttons, browser console errors.

## Metafield Architecture (Industry-Specific)

- [SHP-039] [S5§6] Proposed data contract for Home & Improvement. Technical: dimensions, weight, materials, finish, colour, capacity, power requirements, specs. Compatibility: compatible products/accessories/equipment, applications, usage categories. Documentation: installation manual, spec sheet, warranty, safety, maintenance, certifications. Merchandising: features, highlights, comparison attributes, badges, applications, complementary products.
- [SHP-040] [S5§6] Use typed Shopify metafields and metaobjects. Reusable presentation components reading merchant-defined dynamic sources. Graceful fallbacks where info missing. Never show fabricated specs or certifications.
- [SHP-041] [S5§6] Document recommended metafield definitions, types, example values and relationships (deferred to METAFIELDS.md, Phase 6).
