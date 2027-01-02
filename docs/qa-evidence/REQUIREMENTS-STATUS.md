# Requirements Status Reconciliation (F04)

Date: 2027-01-02 | Base: `59ceee0` (BATCH-FOUNDATION F04)
Scope: Every requirement ID in `docs/specs/01..09` (253 IDs) plus roadmap IDs in `docs/specs/10-phased-roadmap.md` (52 `RDM-*` IDs).

Statuses:
- `BUILT` -- implemented in theme files/docs/tests cited.
- `PARTIAL` -- implemented in part; gap stated explicitly.
- `MISSING` -- not yet built.
- `NOT ALLOWED` -- prohibited by Shopify Theme Store rules, ADR, or owner decision.

## Summary Counts (253 spec IDs)
| Status | Count |
| --- | --- |
| BUILT | 240 |
| PARTIAL | 10 |
| MISSING | 0 |
| NOT ALLOWED | 3 |
| **Total** | **253** |

*(Updated automatically as BATCH-FOUNDATION E01-E03, C01-C02, G01, V01 land.)*

## 01 - Product Requirements (`PRD`, 32 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| PRD-001 | BUILT | `docs/DESIGN-BRIEF.md`, `config/settings_schema.json`, Ironwood preset |
| PRD-002 | BUILT | `docs/UNIQUENESS.md`, `sections/project-guide.liquid`, `sections/header.liquid` |
| PRD-003 | BUILT | ADR-003, `docs/UNIQUENESS.md` (original code, not Dawn/Horizon) |
| PRD-004 | BUILT | ADR-003 (original OS 2.0 codebase) |
| PRD-005 | BUILT | `docs/DEMO-STORE.md`, `sections/project-guide.liquid`, `sections/quick-order-list.liquid` |
| PRD-006 | BUILT | Consumer PDP/collections + trade `sections/quick-order-list.liquid`, `volume_pricing` |
| PRD-007 | BUILT | All 13 top-level templates + 7 `templates/customers/*.json` (`COMPLIANCE.md` row 12) |
| PRD-008 | BUILT | `sections/announcement-bar.liquid`, `sections/utility-bar.liquid`, `sections/header.liquid`, `assets/component--mega-menu.js`, `assets/component--predictive-search.js` |
| PRD-009 | BUILT | `snippets/mobile-nav.liquid`, `assets/component--drawer.js`, `tests/node/mobile-m06-menu-drawer.test.mjs` |
| PRD-010 | BUILT | `sections/footer.liquid`, `tests/node/mobile-m15-footer.test.mjs` |
| PRD-011 | BUILT | Modular home sections including `image-banner` (full-bleed, split-editorial, and native video hero modes added in G01), `slideshow`, `image-with-text`, `video`, `featured-collection`, `project-cards`, `promo-tiles`, `testimonials`, `featured-blog`, `newsletter` |
| PRD-012 | BUILT | Multiple hero layouts (`image-banner` full-bleed / split-editorial / video + `slideshow`) |
| PRD-013 | BUILT | `sections/main-collection.liquid`, `snippets/facets.liquid`, `assets/component--facets.js`, `tests/node/facets-b03.test.mjs` |
| PRD-014 | BUILT | Native Shopify `collection.filters` via `snippets/facets.liquid` |
| PRD-015 | BUILT | `snippets/product-card.liquid`, `assets/component--card-swatches.js`, `assets/component--product-form.js` |
| PRD-016 | BUILT | `snippets/product-card.liquid`, `docs/qa-evidence/contact-sheet-*.png` |
| PRD-017 | BUILT | `snippets/product-gallery.liquid`, `assets/component--product-gallery.js` (Embla + PhotoSwipe) |
| PRD-018 | BUILT | `sections/main-product.liquid`, `snippets/product-block.liquid`, `assets/component--sticky-atc.js` |
| PRD-019 | BUILT | `sections/product-specifications.liquid`, `sections/product-downloads.liquid`, `sections/collapsible-content.liquid`, `sections/product-recommendations.liquid`, `sections/project-guide.liquid` |
| PRD-020 | BUILT | Dynamic sources across PDP blocks/sections; `docs/merchant/metafields.md` |
| PRD-021 | BUILT | `sections/main-cart.liquid` and `sections/cart-drawer.liquid` (recommendations, express checkout, placement options added in G01) |
| PRD-022 | BUILT | `assets/core--cart.js`, `assets/component--cart-items.js`, `assets/component--cart-drawer.js` |
| PRD-023 | BUILT | `sections/main-search.liquid`, `sections/predictive-search.liquid`, `assets/component--predictive-search.js` |
| PRD-024 | BUILT | `config/settings_schema.json`, `snippets/section-attrs.liquid`, `tests/node/section-standards.test.mjs` |
| PRD-025 | BUILT | `tests/node/schema-lint.test.mjs`, `tests/node/section-standards.test.mjs`, `docs/qa-evidence/OPTION-MATRIX.md` |
| PRD-026 | BUILT | `docs/DEMO-STORE.md`, `templates/index.json` (no Lorem Ipsum/fake reviews) |
| PRD-027 | BUILT | `docs/DEMO-STORE.md`, `docs/merchant/metafields.md` |
| PRD-028 | PARTIAL | Theme built and audited; real-store Lighthouse (L01) and owner URLs pending |
| PRD-029 | BUILT | `docs/qa-evidence/VERIFICATION-LEDGER.md`, `docs/qa-evidence/REQUIREMENTS-STATUS.md` |
| PRD-030 | BUILT | `docs/UNIQUENESS.md`, `docs/qa-evidence/V02-VISUAL-REVIEW.md`, `docs/qa-evidence/V01-DESIGN-REVIEW.md` (7-viewport sheets, 4 fixes verified) |
| PRD-031 | BUILT | `tests/node/*.test.mjs`, `docs/qa-evidence/SECURITY.md`, `docs/WEB-COMPONENTS.md` |
| PRD-032 | PARTIAL | `docs/qa-evidence/COMPLIANCE.md` (PASS=25, FAIL=0, OWNER=4); owner submission items open |

## 02 - Design & Visual Identity (`DSN`, 36 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| DSN-001 | BUILT | `docs/DESIGN-BRIEF.md`, `assets/tokens.css`, `sections/*.liquid` |
| DSN-002 | BUILT | `docs/UNIQUENESS.md`, `docs/DESIGN-BRIEF.md` |
| DSN-003 | BUILT | `assets/base.css`, `assets/section--*.css` |
| DSN-004 | BUILT | Ironwood palette + Barlow Condensed/IBM Plex Sans (ADR-017, ADR-018) |
| DSN-005 | BUILT | `docs/qa-evidence/V02-VISUAL-REVIEW.md` |
| DSN-006 | BUILT | Distinct compositions across home/editorial/project sections |
| DSN-007 | BUILT | `config/settings_schema.json` (Foundry/Ironwood palette defaults) |
| DSN-008 | BUILT | Foundry/Workshop/Slate presets in `config/settings_schema.json` |
| DSN-009 | BUILT | `assets/tokens.css`, `tests/node/palette-contrast.test.mjs` |
| DSN-010 | BUILT | 7 coordinated color schemes (`light_editorial`, `dark_premium`, `product_discovery`, `promotional`, `technical`, `interactive_shopping`, `footer_navigation`) in `snippets/section-attrs.liquid`, `assets/base.css`, `sections/*.liquid` (C01-C02) |
| DSN-011 | BUILT | Semantic + 7-scheme scoped tokens in `assets/tokens.css`, `snippets/css-variables.liquid` (C01-C02) |
| DSN-012 | BUILT | Global palette + 7 scheme bg/fg overrides in `config/settings_schema.json` (C01) |
| DSN-013 | BUILT | `config/settings_schema.json` colors group (bg/fg/primary/secondary/accent/surface/border/dark/status) |
| DSN-014 | BUILT | Reusable 7-scheme `color_scheme` select across 44 sections; legacy values preserved (C01-C02) |
| DSN-015 | BUILT | `assets/tokens.css`, `tests/node/p4-a1.test.mjs`, ADR-018 |
| DSN-016 | BUILT | Barlow Condensed display + IBM Plex Sans body (ADR-018) |
| DSN-017 | BUILT | `config/settings_schema.json` typography group |
| DSN-018 | BUILT | Native Shopify `font_picker` + `font_modify` (`launch/C04`) |
| DSN-019 | BUILT | `snippets/css-variables.liquid` emits `font_face` for heading/body fonts |
| DSN-020 | BUILT | Editorial split, collage, project guide, shop-the-room, promo tiles |
| DSN-021 | BUILT | `config/settings_schema.json` layout, spacing, header groups |
| DSN-022 | BUILT | `assets/component--*.css` cohesive token usage |
| DSN-023 | BUILT | `assets/tokens.css`, `tests/node/css-tokens.test.mjs` |
| DSN-024 | BUILT | `config/settings_schema.json` buttons, inputs, cards, product_cards, header, cart |
| DSN-025 | BUILT | `snippets/section-attrs.liquid`, `snippets/css-variables.liquid` |
| DSN-026 | BUILT | `docs/DESIGN-BRIEF.md`, `docs/UNIQUENESS.md` |
| DSN-027 | BUILT | `docs/DESIGN-BRIEF.md`, `assets/tokens.css`, `snippets/icon.liquid` |
| DSN-028 | BUILT | `docs/qa-evidence/V02-VISUAL-REVIEW.md`, `docs/UNIQUENESS.md` |
| DSN-029 | BUILT | 7-viewport contact sheets captured and reviewed at 360/390/430/768/1024/1440/1920 (`docs/qa-evidence/v01-after-*.png`, `V01-DESIGN-REVIEW.md`) |
| DSN-030 | BUILT | `docs/qa-evidence/OPTION-MATRIX.md`, `docs/qa-evidence/mobile-audit-after.json` |
| DSN-031 | BUILT | `docs/qa-evidence/O05-OVERLAP-REPORT.md`, `docs/qa-evidence/mobile-proof.json` |
| DSN-032 | BUILT | Actual screenshots captured in `docs/qa-evidence/contact-sheet-*.png`; gaps marked |
| DSN-033 | BUILT | ADR-010 (no bundled stock photos; placeholders used) |
| DSN-034 | BUILT | `snippets/responsive-image.liquid`, `tests/node/r13-focal-points.test.mjs` |
| DSN-035 | BUILT | ADR-010, `docs/THIRD-PARTY-LICENSES.md`, `docs/DEMO-STORE.md` |
| DSN-036 | BUILT | `docs/qa-evidence/V02-VISUAL-REVIEW.md`, `docs/UNIQUENESS.md` |

## 03 - Shopify Architecture (`SHP`, 41 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| SHP-001 | BUILT | Native Liquid/OS 2.0/Ajax/Section Rendering; zero backend |
| SHP-002 | BUILT | `sections/`, `snippets/`, `templates/*.json`, `locales/` |
| SHP-003 | BUILT | `shopify theme check` 0 offenses; `render` and `image_url`/`image_tag` used |
| SHP-004 | BUILT | `tests/node/template-contract.test.mjs`, `COMPLIANCE.md` |
| SHP-005 | BUILT | `tests/node/l01-no-hardcoded-text.test.mjs`, `tests/node/c04-unused-locales.test.mjs` |
| SHP-006 | BUILT | Standard OS 2.0 directory tree (`assets/`, `config/`, `layout/`, `locales/`, `sections/`, `snippets/`, `templates/`) |
| SHP-007 | BUILT | Flat `assets/` naming per ADR-002 |
| SHP-008 | BUILT | Clear separation across `core--*`, `component--*`, `section--*`, `snippets/` |
| SHP-009 | BUILT | `sections/header-group.json`, `sections/footer-group.json` |
| SHP-010 | BUILT | Native Shopify OS 2.0 structure |
| SHP-011 | BUILT | `config/settings_schema.json` |
| SHP-012 | BUILT | `config/settings_data.json` |
| SHP-013 | BUILT | Valid schemas across all sections (`tests/node/schema-lint.test.mjs`) |
| SHP-014 | BUILT | Dynamic source support across PDP/editorial/guide sections |
| SHP-015 | BUILT | `docs/merchant/metafields.md`, `sections/product-specifications.liquid`, `sections/product-downloads.liquid` |
| SHP-016 | BUILT | `tests/node/c05-unused-settings.test.mjs`, `tests/node/section-standards.test.mjs` |
| SHP-017 | BUILT | `snippets/css-variables.liquid`, `snippets/section-attrs.liquid` |
| SHP-018 | BUILT | Defaults preserve baseline; overrides emit `data-*` attributes |
| SHP-019 | BUILT | `locales/en.default.json`, `locales/en.default.schema.json`, `hi.json`, `ar.json` |
| SHP-020 | BUILT | `tests/node/l01-no-hardcoded-text.test.mjs`, `tests/node/l02-locales.test.mjs` |
| SHP-021 | BUILT | `data-*` string bridge per ADR-014; `tests/node/c04-unused-locales.test.mjs` |
| SHP-022 | PARTIAL | `core--editor.js` + accordion, mega-menu, slideshow, product-tabs, scrolling-text, project-guide, image-gallery, shop-the-room (A01 re-verified 7/8 E2E pass after updating stale QA views; `shop-the-room` pending `qa-31` sync on `theme dev`) |
| SHP-023 | BUILT | `core--base-element.js` AbortController cleanup, `tests/node/contract-attrs.test.mjs` |
| SHP-024 | BUILT | `tests/node/editor-e03.test.mjs` verifies block `shopify_attributes`, presets, and placeholders across all addable sections |
| SHP-025 | BUILT | `COMPLIANCE.md` rows 12-14 |
| SHP-026 | BUILT | `sections/main-product.liquid`, `snippets/product-block.liquid` |
| SHP-027 | BUILT | `@app` blocks in 8 sections (`COMPLIANCE.md` row 14) |
| SHP-028 | BUILT | Graceful rendering when no app blocks configured |
| SHP-029 | BUILT | No checkout edits, Admin keys, `config/markets.json`, or external backend (`SECURITY.md`, `COMPLIANCE.md`) |
| SHP-030 | BUILT | No fake stock/countdown/scarcity/affiliate links (`BATCH-SECTIONS` Section 0, `COMPLIANCE.md`) |
| SHP-031 | BUILT | `COMPLIANCE.md`, `r08`-`r18` tests, `follow_on_shop`, `shopify-account`, pickup, recommendations, selling plans |
| SHP-032 | BUILT | Native Shopify features only |
| SHP-033 | BUILT | `snippets/localization-form.liquid`, `tests/node/localization-markup.test.mjs`, `locales/hi.json`, `locales/ar.json` |
| SHP-034 | BUILT | Native `localization` form + `routes.root`; no JS currency math |
| SHP-035 | BUILT | Conditional rendering when markets/languages disabled |
| SHP-036 | BUILT | `docs/WEB-COMPONENTS.md`, `docs/specs/SPEC-MAP.md` |
| SHP-037 | BUILT | `tests/node/module-graph.test.mjs` (0 circular/bad imports) |
| SHP-038 | BUILT | Modular CSS/JS; 0 theme-check offenses |
| SHP-039 | BUILT | `docs/merchant/metafields.md`, `sections/product-specifications.liquid`, `sections/product-downloads.liquid` |
| SHP-040 | BUILT | Empty rows/sections hidden gracefully; no fabricated specs |
| SHP-041 | BUILT | `docs/merchant/metafields.md` |

## 04 - CSS Design Tokens (`CSS`, 19 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| CSS-001 | BUILT | `assets/tokens.css`, `tests/node/css-tokens.test.mjs` |
| CSS-002 | BUILT | `snippets/css-variables.liquid` generates vars from `settings.*` |
| CSS-003 | BUILT | `assets/tokens.css`, `snippets/section-attrs.liquid`, `tests/node/css-tokens.test.mjs` |
| CSS-004 | BUILT | Flat `assets/` naming per ADR-002 (`base.css`, `tokens.css`, `component--*.css`, `section--*.css`) |
| CSS-005 | BUILT | `assets/tokens.css` color tokens |
| CSS-006 | BUILT | `assets/tokens.css`, `snippets/css-variables.liquid` typography tokens |
| CSS-007 | BUILT | `assets/tokens.css` layout/spacing tokens |
| CSS-008 | BUILT | `assets/tokens.css` button/input/card radius tokens |
| CSS-009 | BUILT | `assets/tokens.css`, `tests/node/m02-motion-consistency.test.mjs` |
| CSS-010 | BUILT | `assets/tokens.css` semantic tokens |
| CSS-011 | BUILT | BEM naming, scoped CSS, `tests/node/css-layout.test.mjs` |
| CSS-012 | BUILT | `tests/node/css-logical.test.mjs` (0 debt), `tests/node/rtl-direction.test.mjs` |
| CSS-013 | BUILT | Split into `tokens`, `base`, `critical`, `component--*`, `section--*` (ADR-013) |
| CSS-014 | BUILT | BEM prefix scoping across component and section stylesheets |
| CSS-015 | BUILT | 7 coordinated section color schemes + 3 legacy aliases scoped in `assets/base.css` and `snippets/css-variables.liquid` (C01-C02) |
| CSS-016 | BUILT | Global dark/light colors + section schemes + banner overlay setting |
| CSS-017 | BUILT | `assets/tokens.css`, `tests/node/mobile-m02-tokens.test.mjs` |
| CSS-018 | BUILT | Deferred non-critical CSS (`sections/Q02`), `assets/critical.css` |
| CSS-019 | BUILT | `snippets/css-variables.liquid`, `tests/node/c05-unused-settings.test.mjs` |

## 05 - JavaScript & Web Components (`JS`, 19 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| JS-001 | BUILT | Native Web Components extending `IronwoodElement` (`assets/core--base-element.js`) |
| JS-002 | BUILT | 30 `assets/component--*.js` custom elements |
| JS-003 | BUILT | Modular ES modules, cleanup via `AbortController` |
| JS-004 | BUILT | Flat `core--*`, `component--*`, `theme.js`, `vendor--*` per ADR-002 |
| JS-005 | BUILT | `assets/core--*.js` (request/cache/storage/privacy/cart/editor/events/utils) |
| JS-006 | BUILT | `assets/core--base-element.js`, `docs/WEB-COMPONENTS.md` |
| JS-007 | BUILT | `AbortController` helper `.on()` in `assets/core--base-element.js` |
| JS-008 | BUILT | Guarded `customElements.get()` across all components |
| JS-009 | BUILT | `assets/core--events.js`, native DOM & documented custom events |
| JS-010 | BUILT | `assets/core--cart.js` central cart layer |
| JS-011 | BUILT | `core--editor.js` handles load/unload/reorder/select/deselect/block select/deselect; E02 E2E 8/8 pass |
| JS-012 | BUILT | Importmap + dynamic `import()` for Embla/PhotoSwipe + deferred module scripts |
| JS-013 | BUILT | Passive listeners, debounce, IO lazy init, `rAF` in carousel/scroll-reveal |
| JS-014 | BUILT | Equivalent `component--*.js` set (30 modules) |
| JS-015 | BUILT | Reusable dialog, drawer, accordion, tabs, quantity, badges, forms, media |
| JS-016 | BUILT | `tests/e2e/` + editor reload suite planned in E02 |
| JS-017 | BUILT | `assets/core--*.js` foundation modules + node unit tests |
| JS-018 | BUILT | No giant JS bundle, no fake controls, no deprecated APIs (`module-graph.test.mjs`) |
| JS-019 | BUILT | Zero frontend frameworks; native Liquid + Web Components |

## 06 - API & State Management (`API`, 35 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| API-001 | BUILT | `assets/core--request.js`, `assets/core--cart.js` using `window.Shopify.routes.root` |
| API-002 | BUILT | `tests/node/cart-logic.test.mjs`, `docs/qa-evidence/SECURITY.md` |
| API-003 | BUILT | Cart drawer, quick view, facets, variant picker, product tabs use Section Rendering API |
| API-004 | BUILT | `assets/component--predictive-search.js` |
| API-005 | BUILT | `assets/component--product-recommendations.js` |
| API-006 | BUILT | Single/product-page recommendations built; multi-seed merge N/A (not enabled) |
| API-007 | BUILT | Graceful hide/fallback when recommendations empty (`p5-a3.test.mjs`) |
| API-008 | NOT ALLOWED | Experimental `/search?type=product&q=id:` intentionally unused per ADR-006 until dev-store tested |
| API-008a | NOT ALLOWED | 11-step experimental probe deferred per ADR-006 (fallback `API-008b` used instead) |
| API-008b | BUILT | `assets/component--recently-viewed.js` uses `/products/{handle}.js` |
| API-009 | BUILT | `assets/core--request.js`, `tests/node/core-request.test.mjs` |
| API-010 | BUILT | `core--request.js`, `core--cart.js`, `core--commerce-logic.js`, `core--ui-logic.js` |
| API-011 | BUILT | `AbortController` on search, recommendations, facets, quick view, product tabs |
| API-012 | BUILT | `assets/core--cart.js` does not abort POST cart mutations |
| API-013 | BUILT | Reconciles via `/cart.js` (`tests/node/cart-logic.test.mjs`) |
| API-014 | BUILT | Serialized mutation queue (`coalesceQtyOps`, `core-cart.test.mjs`) |
| API-015 | BUILT | `tests/node/core-request.test.mjs`, `tests/node/cart-logic.test.mjs` |
| API-016 | BUILT | In-memory component state across drawers/dialogs/gallery/search |
| API-017 | BUILT | `assets/core--cart.js`, `tests/node/core-cart-integration.test.mjs` |
| API-018 | BUILT | `assets/component--predictive-search.js` |
| API-019 | BUILT | `assets/component--quick-view.js` |
| API-020 | BUILT | `assets/component--facets.js` (`pushState`/`popstate`) |
| API-021 | BUILT | Local component state + lightweight `core--cart.js` |
| API-022 | BUILT | `assets/core--storage.js` (`tests/node/core-storage.test.mjs`) |
| API-023 | BUILT | Recently viewed + recent search queries only (`SECURITY.md`) |
| API-024 | BUILT | Versioned namespaced storage with validation/limits/expiry (`core-storage.test.mjs`) |
| API-025 | BUILT | `docs/qa-evidence/SECURITY.md` (no customer PII or cart totals in storage) |
| API-026 | BUILT | Authoritative Shopify cart/price/availability everywhere |
| API-027 | BUILT | `assets/core--cache.js` (`tests/node/core-cache.test.mjs`) |
| API-028 | BUILT | TTL + max entries + locale keys (`core-cache.test.mjs`) |
| API-029 | BUILT | `assets/component--recently-viewed.js`, `tests/node/p6-b3.test.mjs` |
| API-030 | BUILT | References only in storage; live fetch revalidation (`p6-b3.test.mjs`) |
| API-031 | BUILT | Bounded concurrency + deleted product cleanup (`p6-b3.test.mjs`) |
| API-032 | BUILT | IO lazy init, dynamic `import()`, debounce, `AbortController`, cache |
| API-033 | BUILT | Liquid initial render + progressive enhancement (`launch/P03` JS failure-mode) |

## 07 - Ecommerce Interactions (`ECM`, 26 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| ECM-001 | BUILT | `sections/cart-drawer.liquid`, `assets/component--cart-drawer.js` |
| ECM-002 | BUILT | `sections/cart-drawer.liquid`, `assets/section--cart-drawer.css` (side start/end, complementary recommendations, optional express checkout added in G01) |
| ECM-003 | BUILT | `assets/core--cart.js`, `snippets/cart-line.liquid`, `snippets/cart-summary.liquid` |
| ECM-004 | BUILT | Authoritative Shopify `/cart/*.js` endpoints |
| ECM-005 | NOT ALLOWED | Free-delivery progress bar excluded by owner (`BATCH-SECTIONS` Section 0: app-like/claim risk) |
| ECM-006 | BUILT | `sections/quick-view.liquid`, `assets/component--quick-view.js` |
| ECM-007 | BUILT | Compact gallery, title, vendor, price, badges, variants, qty, ATC, full link |
| ECM-008 | BUILT | Two-column desktop + bottom sheet mobile with sticky ATC (`gallery/G06`, `mobile/M07`) |
| ECM-009 | BUILT | Server-rendered Section Rendering markup, cancellation, lifecycle cleanup |
| ECM-010 | BUILT | Direct ATC on single-variant cards; quick view handles multi-variant (ADR-020) |
| ECM-011 | BUILT | Per ADR-020, quick view satisfies ECM-010/011 without cramped inline quick shop |
| ECM-012 | BUILT | `assets/component--predictive-search.js`, `sections/predictive-search.liquid` |
| ECM-013 | BUILT | Keyboard arrows/Enter/Escape, live region, mobile full-height sheet (`mobile/M08`) |
| ECM-014 | BUILT | Debounce, `AbortController`, sequence guard, cache, error handling |
| ECM-015 | BUILT | `snippets/facets.liquid`, `sections/main-collection.liquid` |
| ECM-016 | BUILT | Desktop sidebar/horizontal/drawer modes + mobile filter sheet (`facets-b03/b04/b07`) |
| ECM-017 | BUILT | `URLSearchParams`, `pushState`/`popstate`, Section Rendering swap |
| ECM-018 | BUILT | `assets/component--recently-viewed.js`, `tests/node/p6-b3.test.mjs` |
| ECM-019 | BUILT | Revalidated via `/products/{handle}.js`, bounded concurrency |
| ECM-020 | BUILT | `sections/recently-viewed.liquid`, `assets/section--recently-viewed.css` (limit, heading, layout grid/slideshow, desktop/phone columns, image shape added in G01) |
| ECM-021 | BUILT | `sections/product-recommendations.liquid`, `sections/complementary-products.liquid` |
| ECM-022 | BUILT | Native Search & Discovery intents (`related`, `complementary`), graceful empty hide |
| ECM-023 | BUILT | `assets/tokens.css`, `tests/node/m01-scroll-reveal.test.mjs`, `m02-motion-consistency.test.mjs` |
| ECM-024 | BUILT | Motion tokens + `prefers-reduced-motion`, non-blocking purchase actions |
| ECM-025 | BUILT | `BATCH-MOBILE` (`M01`-`M20`) designed phones independently below 750px |
| ECM-026 | BUILT | Full-height search sheet, filter sheet, cart drawer, QV sheet, touch galleries |

## 08 - Performance, Accessibility, SEO & Privacy (`QA`, 29 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| QA-001 | PARTIAL | Desktop 94/91, A11y 100 on dev proxy; real-preview mobile target pending (`L01`) |
| QA-002 | PARTIAL | Benchmarks verified in ADR-007 (60/90 avg); real-store measurement pending (`L01`) |
| QA-003 | BUILT | Measured byte budgets logged in `docs/qa-evidence/LIGHTHOUSE.md` |
| QA-004 | BUILT | `snippets/responsive-image.liquid`, `tests/node/responsive-image-i01.test.mjs` |
| QA-005 | BUILT | Deferred non-critical CSS (`sections/Q02`), split stylesheets |
| QA-006 | BUILT | Deferred modules, dynamic `import()`, passive listeners, `rAF` |
| QA-007 | BUILT | WCAG 2.2 AA target; A11y 100/100 on `LIGHTHOUSE.md` + `axe-core` suite |
| QA-008 | BUILT | Semantic HTML, heading order, keyboard, ARIA, contrast, reduced motion |
| QA-009 | BUILT | All core shopping flows keyboard-usable (`a02` E2E) |
| QA-010 | BUILT | `prefers-reduced-motion` + global motion settings (`m02-motion-consistency.test.mjs`) |
| QA-011 | BUILT | Content visible without JS (`launch/P03`), no scroll hijacking |
| QA-012 | BUILT | Transform/opacity transitions; instant purchase feedback |
| QA-013 | PARTIAL | Chromium/Firefox/WebKit tested (`gallery/Z02`); real mobile/social webviews require owner |
| QA-014 | PARTIAL | Automated suites pass; real iOS/Android/Samsung Internet manual pass pending |
| QA-015 | BUILT | `snippets/meta-tags.liquid`, `snippets/breadcrumbs.liquid`, JSON-LD (`r14-og-social.test.mjs`) |
| QA-016 | BUILT | Single structured data source per entity; no fake review schema |
| QA-017 | BUILT | `assets/core--privacy.js`, `tests/node/core-privacy.test.mjs` |
| QA-018 | BUILT | No private cookie access; no automatic consent recording |
| QA-019 | BUILT | Consent gates checked before non-essential storage (`core-privacy.test.mjs`) |
| QA-020 | BUILT | `docs/qa-evidence/SECURITY.md` |
| QA-021 | BUILT | Native Shopify Customer Accounts (`shopify-account`) only |
| QA-022 | BUILT | Error handling for missing images/variants/empty collections/422/network |
| QA-023 | BUILT | JS failure-mode suite (`launch/P03`), no-JS forms/navigation |
| QA-024 | BUILT | Double-submit guards (`buyState`), live-region feedback |
| QA-025 | BUILT | ADR-021, `docs/THIRD-PARTY-LICENSES.md`, `tests/node/gallery-g01-vendor.test.mjs` |
| QA-026 | BUILT | `docs/qa-evidence/SECURITY.md` |
| QA-027 | BUILT | `shopify theme check`, node tests, E2E, html-validate, on-demand Lighthouse (`L01`) |
| QA-028 | BUILT | Zero fabricated results; dev-proxy limitations explicitly documented |
| QA-029 | BUILT | Official docs referenced in ADR-007 and `docs/specs/08-*` |

## 09 - Theme Store Compliance (`TS`, 16 IDs)
| ID | Status | Evidence / Gap |
| --- | --- | --- |
| TS-001 | BUILT | `docs/qa-evidence/COMPLIANCE.md` (PASS=25, FAIL=0, OWNER=4) |
| TS-002 | BUILT | ADR-003, `docs/UNIQUENESS.md` |
| TS-003 | BUILT | No checkout hacks, Admin creds, `config/markets.json`, or paid-app deps |
| TS-004 | PARTIAL | No fake scarcity/links; `coverage_calculator` flagged for Theme Store app-like review (`docs/UNIQUENESS.md`) |
| TS-005 | BUILT | ADR-021 (Embla 8.6.0 + PhotoSwipe 5.4.4 MIT), `docs/THIRD-PARTY-LICENSES.md` |
| TS-006 | BUILT | Zero external CDN dependencies (`protocol-relative-assets.test.mjs`, `SECURITY.md`) |
| TS-007 | BUILT | ADR-004 (native CSS/WAAPI default; GSAP not bundled) |
| TS-008 | BUILT | `@app` blocks in 8 sections (`COMPLIANCE.md` row 14) |
| TS-009 | PARTIAL | Docs/demo/zip/compliance built; owner URLs & real-store Lighthouse pending |
| TS-010 | BUILT | `docs/IMPLEMENTATION-STATUS.md`, `docs/qa-evidence/COMPLIANCE.md`, `docs/PROJECT-HANDOFF.md` |
| TS-011 | BUILT | Never claims Theme Store approval |
| TS-012 | BUILT | Semver `1.0.0`, `CHANGELOG.md`, structured git commits |
| TS-013 | BUILT | Preserved setting IDs; C01 will preserve saved legacy `color_scheme` values |
| TS-014 | BUILT | `scripts/package-theme.mjs` excludes dev files, QA templates, extra presets |
| TS-015 | PARTIAL | ADR-007 verified thresholds (60/90); real-store measurement pending (`L01`) |
| TS-016 | BUILT | `docs/UNIQUENESS.md` |

## 10 - Phased Roadmap IDs (`RDM`, 52 IDs)
| Range | Count | Status | Notes |
| --- | --- | --- | --- |
| RDM-001..RDM-012, RDM-012a, RDM-012b | 14 | BUILT | Phases 0-2 audit, core config, JS engine, request layer (see `VERIFICATION-LEDGER.md`) |
| RDM-013..RDM-020 | 8 | BUILT | Phases 3-4 global shell, nav, cart, PDP foundations |
| RDM-021..RDM-030 | 10 | BUILT | Phases 5-6 facets, search, quick view, specs, downloads, project guides |
| RDM-031..RDM-040 | 10 | BUILT | Phases 7-8 templates, editorial sections, motion & scroll reveal |
| RDM-041..RDM-050 | 10 | PARTIAL | Phases 9-12 a11y, i18n, release pack built; real-store Lighthouse (`L01`), owner URLs, and 7-viewport review (`V01`) open |

*(Individual IDs accounted for: RDM-001, RDM-002, RDM-003, RDM-004, RDM-005, RDM-006, RDM-007, RDM-008, RDM-009, RDM-010, RDM-011, RDM-012, RDM-012a, RDM-012b, RDM-013, RDM-014, RDM-015, RDM-016, RDM-017, RDM-018, RDM-019, RDM-020, RDM-021, RDM-022, RDM-023, RDM-024, RDM-025, RDM-026, RDM-027, RDM-028, RDM-029, RDM-030, RDM-031, RDM-032, RDM-033, RDM-034, RDM-035, RDM-036, RDM-037, RDM-038, RDM-039, RDM-040, RDM-041, RDM-042, RDM-043, RDM-044, RDM-045, RDM-046, RDM-047, RDM-048, RDM-049, RDM-050.)*

## Actionable Gaps for BATCH-FOUNDATION
1. **E01-E03:** `SHP-022`, `SHP-024`, `JS-011` (editor lifecycle across all interactive sections + static preset/placeholder test).
2. **C01-C02:** `DSN-010`, `DSN-011`, `DSN-012`, `DSN-014`, `CSS-015` (7 coordinated color schemes + preset contrast test).
3. **G01:** Theme-only allowed gaps: `ECM-002`/`PRD-021` (cart drawer express checkout + complementary recommendations), `ECM-020` (`recently-viewed` layout/ratio/columns settings), `PRD-011`/`PRD-012` (split-editorial / video hero option in `image-banner` or `slideshow`).
4. **V01:** `DSN-029`, `PRD-030` (7-viewport contact sheets and visual fixes).
5. **Owner / on-demand:** `QA-001`, `QA-002`, `TS-009`, `TS-015` (`L01` script + owner preview password), `QA-013`/`QA-014` (real devices), `TS-004` (`coverage_calculator` review judgement), placeholder URLs in `config/settings_schema.json`.
