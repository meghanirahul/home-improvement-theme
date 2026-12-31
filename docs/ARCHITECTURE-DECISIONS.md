# ARCHITECTURE DECISIONS

**Format:** ID | Date | Decision | Reason | Status

---

## ADR-001 â€” Environment Findings

**Date:** 2026-11-06 | **Updated:** 2026-11-07
**Decision:** Environment verified individually on 2026-11-07. Results:

| Tool | Version | Status |
|---|---|---|
| Node.js | v26.10.0 | VERIFIED |
| npm | 11.11.0 | VERIFIED |
| git | 2.49.0.windows.1 | VERIFIED |
| Shopify CLI | 5.0.1 | VERIFIED |
| `shopify theme check` | reports `unknown` version but command runs | VERIFIED (CLI built-in) |

**Note on `shopify theme check --version`:** Returns `unknown` â€” expected for the CLI-bundled checker (Shopify CLI v3+ bundles Theme Check; the standalone `theme-check` binary is deprecated). Command runs correctly regardless.

**Dev store:** theme-dev-frptbhox (user confirmed 2026-11-07).

**Shopify Dev MCP:** Not connected. To add: place `{"mcpServers": {"shopify-dev-mcp": {"command": "npx", "args": ["-y", "@shopify/dev-mcp@latest"]}}}` in `.mcp.json` in workspace root. Do not edit global config via agent.

**Agent directory:** `.agents/` â€” created in Session 0.

**Status:** RESOLVED.

---

## ADR-002 â€” Flat Assets/ Naming Scheme

**Date:** 2026-11-06
**Decision:** Use prefix-based naming for all files in the flat `assets/` directory. Prefixes:
- CSS: no prefix for globals (`base.css`, `tokens.css`, `layout.css`, `typography.css`, `utilities.css`, `animations.css`, `responsive.css`); section-specific CSS uses `section--{name}.css`
- JS: `component--{name}.js`, `feature--{name}.js`, `util--{name}.js`, `core--{name}.js`
- Icons/SVG: `icon--{name}.svg`
- Vendor JS (if approved): `vendor--{library-name}.js`

**Reason:** Shopify's `assets/` directory does not support subfolders. The prefix scheme provides logical grouping within a flat namespace and avoids collisions.
**Status:** ACCEPTED.

---

## ADR-003 â€” Codebase Origin

**Date:** 2026-11-06 | **Updated:** 2026-11-07
**Decision:** Scaffold from Shopify's official Skeleton Theme (`shopify/skeleton-theme`) into the workspace root, preserving `AGENTS.md`, `.agents/`, `docs/`, and `.git`. The Skeleton theme is an approved starting point per official Shopify Theme Store requirements (verified 2026-11-07, source: shopify.dev/docs/storefronts/themes/store/requirements).

**Verified facts (2026-11-07):**
- Approved bases: Shopify Skeleton Theme OR fully original code.
- Prohibited: Dawn, Horizon, or any commercial theme derivation â€” results in immediate rejection.
- Skeleton theme structure uses `blocks/` for reusable components, `layouts/`, `templates/` (Liquid roots, NOT JSON initially), `snippets/`, `assets/`, `config/`, `locales/`.
- Clone via `shopify theme init` or `git clone https://github.com/Shopify/skeleton-theme.git`.

**Source:** https://shopify.dev/docs/storefronts/themes/store/requirements (accessed 2026-11-07)

**Status:** ACCEPTED â€” scaffold completed in Phase 0 Batch B.

---

## ADR-004 â€” GSAP / Third-Party Animation Library Policy

**Date:** 2026-11-06 | **Updated:** 2026-11-07
**Decision:** GSAP is now **APPROVED for use** subject to conditions below. Native CSS/WAAPI remains the default for Phases 1â€“7; GSAP integration is planned for Phase 8.

**Verified facts (2026-11-07):**
1. **Theme Store policy:** Shopify permits third-party JS libraries IF: (a) served from Shopify's CDN via `assets/` â€” no external CDNs; (b) appropriate licence obtained; (c) does not hurt performance or block rendering. Source: shopify.dev/docs/storefronts/themes/store/requirements (accessed 2026-11-07).
2. **GSAP licence (post-Webflow acquisition, 2024):** Entire GSAP library including all formerly paid plugins (SplitText, MorphSVG, DrawSVG, ScrollSmoother) is free for commercial use under the Standard "No Charge" licence. Themes and templates are explicitly permitted. Only prohibited use: building a competing visual website builder/animation tool. Source: https://gsap.com/standard-license (accessed 2026-11-07, via gsapvault.com summary).
3. **User decision (2026-11-07):** GSAP not approved until Phase 0 research complete; native CSS/WAAPI is the default. Per verified facts above, GSAP is now cleared.

**Conditions for GSAP use in Phase 8:**
- Bundle `gsap.min.js` and required plugins locally in `assets/` (prefix: `vendor--gsap.min.js`).
- Load only where required; never globally.
- Kill/recreate ScrollTriggers on `shopify:section:unload`.
- Avoid duplicate listeners; guard with `customElements.get()` equivalent.
- Respect `prefers-reduced-motion` â€” disable or reduce all GSAP animations.
- Do not use ScrollSmoother or any effect that overrides native scroll behaviour by default.
- Ask user before including any GSAP plugin beyond core.

**Status:** APPROVED â€” pending Phase 8. Native CSS/WAAPI remains default for Phases 1â€“7.

---

## ADR-005 â€” Canonical Phase Count

**Date:** 2026-11-06
**Decision:** S3's 13-phase sequence (Phases 0â€“12) is canonical for this project. S1's 7-phase workflow (Â§14) is superseded by S3.
**Reason:** S3 is explicitly the phased implementation roadmap. The user's SESSION-0 instructions also state: "S1 describes a 7-phase workflow; S3 describes 13 phases. S3 is canonical." Phase mapping is recorded in `docs/specs/10-phased-roadmap.md` (RDM-050).
**Status:** ACCEPTED.

---

## ADR-006 â€” Product-ID Search Technique

**Date:** 2026-11-06
**Decision:** Default architecture for resolving recently viewed product IDs = stored product handles + `GET /{locale}/products/{handle}.js`. The `/search?type=product&q=id:123+OR+id:456` technique is classified UNVERIFIED EXPERIMENTAL and must not be used in production.
**Reason:** S4Â§9 explicitly states this technique is not officially documented, product `id` is not listed as a searchable property, and it must be tested against a real dev store before production use.
**Status:** UNVERIFIED â€” test against dev store theme-dev-frptbhox in Phase 6. Document results in ADR-006 update. Default to handle-based product API until verified.

---

## ADR-007 â€” Performance and Accessibility Thresholds

**Date:** 2026-11-06 | **Updated:** 2026-11-07
**Decision:** Shopify mandatory minimum thresholds verified from official docs 2026-11-07:

| Metric | Shopify Mandatory Minimum | Pages Tested | Internal Target |
|---|---|---|---|
| Lighthouse Performance | **60** (average) | Home, Product, Collection | 80+ |
| Lighthouse Accessibility | **90** (average) | Home, Product, Collection, Cart | 95+ |

**Verified facts (2026-11-07):**
- Performance: minimum average Lighthouse score of 60 across homepage, product page, collection page. Source: shopify.dev (accessed 2026-11-07).
- Accessibility: minimum average Lighthouse accessibility score of 90 averaged across home, product, collection, cart pages. Source: shopify.com/partners theme guidelines (accessed 2026-11-07).
- Manual accessibility checklist: full keyboard navigation, visible focus states, WCAG AA colour contrast (4.5:1 for normal text), explicit form labels, alt text, touch target minimum 24Ã—24px.
- WCAG conformance target: Level AA.

**Source:** https://shopify.dev/docs/storefronts/themes/store/requirements (accessed 2026-11-07)

**Status:** RESOLVED.

---

## ADR-008 â€” S5 Reference URL Correction

**Date:** 2026-11-06 | **Updated:** 2026-11-07
**Decision:** App block documentation URL confirmed. Correct current URL for app blocks:
- **App blocks (Theme App Extensions):** `https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/app-blocks`
- **Theme settings:** `https://shopify.dev/docs/storefronts/themes/architecture/settings`

**Verified facts (2026-11-07):**
- App blocks live inside Theme App Extensions (not inside the merchant's theme files). They use `type: "@app"` in section schemas.
- Key sections requiring `@app` block support: main product page, featured product section.
- App blocks render via `{%- when '@app' -%} {% render block %}` in section block loops.
- Merchants position app blocks via Theme Editor alongside native theme blocks.

**Source:** shopify.dev architecture/app-blocks documentation (accessed 2026-11-07, via multiple sources confirming URL structure).

**Status:** RESOLVED â€” update `03-shopify-architecture.md` and `09-theme-store-compliance.md` app block references in Phase 1 to use verified URLs.

---

## ADR-009 â€” Theme Codename and Name Uniqueness

**Date:** 2026-11-07
**Decision:** Theme codename is **"Ironwood"** (user confirmed 2026-11-07). Name uniqueness verification is deferred to Phase 12 per user instruction. Do not check or change the name before Phase 12.
**Reason:** Theme Store requires unique theme names. Verification at Phase 12 is appropriate since the name may be refined during development, and official name registration only happens at submission.
**Status:** ACCEPTED â€” uniqueness verification scheduled for Phase 12 (RDM-037).

---

## ADR-010 â€” Asset and Photography Policy

**Date:** 2026-11-07
**Decision:** The Ironwood theme package ships **NO photographic assets**. All placeholders in the theme itself must be original SVG or CSS-based. Demo photography (for the demo store only) stays in the demo store; it must carry a documented licence and must NOT use Unsplash by default.

**Verified facts (2026-11-07) â€” Theme Store asset/licence rules:**
- Shopify requires "appropriate licenses for all third-party plugins and images" bundled in a submitted theme. Source: shopify.dev/docs/storefronts/themes/store/requirements (accessed 2026-11-07).
- Unsplash licence permits commercial use and bundling in themes (not selling raw images as a stock service). However, per user decision: Unsplash is NOT the default.
- Shopify's own **Burst** platform (burst.shopify.com) offers free commercial-use photography as an alternative.
- If demo photography is sourced from any external provider: source, URL, licence type, and date accessed must be documented before demo store setup (Phase 12).

**Decision rationale:** Shipping no photos in the theme package eliminates all licence risk in the submission package. Demo store content is separate and not submitted to the Theme Store.

**Action:** At Phase 12, document all demo store photography sources in a `DEMO-ASSETS-LICENCE.md` file.

**Status:** ACCEPTED.

---

## ADR-013 â€” CSS Architecture: File Split by Responsibility

**Date:** 2026-11-08

**Decision:** Three CSS files in the following load order:

| Order | File | Delivery | Responsibility |
|---|---|---|---|
| 1 | `snippets/css-variables.liquid` | Inline `<style>` in `<head>` | Settings-driven CSS custom properties (colour, font, layout, spacing, motion) |
| 2 | `assets/critical.css` | `<link rel="preload">` | Reset, body/media/form defaults, reduced-motion guard â€” paint-critical only |
| 3 | `assets/tokens.css` | `<link>` (async) | Static non-settings tokens: z-index scale, shadow scale, radius/spacing scales, transition presets |
| 4 | `assets/base.css` | `<link>` (async) | Typography, links, forms, buttons, layout utils, a11y utilities, icon, reduced-motion belt-and-braces |

**Not created:** `typography.css` and `layout.css` as separate files. `base.css` is already sectioned by responsibility (TYPOGRAPHY / LINKS / FORM ELEMENTS / BUTTONS / LAYOUT UTILITIES / A11Y / ICON / MOTION). Splitting would add file-round-trips with no architectural benefit at this phase. Per spec 04 (CSS architecture boundaries), each responsibility layer is an optional extract, not a mandatory separate file.

**Split trigger:** Extract `typography.css` and/or `layout.css` from `base.css` when any one of these conditions is met: (a) `base.css` exceeds ~400 lines, (b) a Phase 2+ component imports a subset of `base.css` and causes a measurable FOUC or render-blocking issue, or (c) the Phase 10 Lighthouse/bundle audit flags CSS payload as a bottleneck. Record the decision in an ADR-013 update at that time.

**Duplication removed:** `critical.css` and `base.css` both had a `prefers-reduced-motion` guard. This is intentional belt-and-braces (critical.css fires before base.css loads). No true duplication removed â€” both are needed.

**Status:** ACCEPTED.

---

## ADR-011 â€” Architecture Reconciliation: Block-First â†’ OS 2.0 Sections

**Date:** 2026-11-07
**Decision:** Discard Skeleton v2 block-first architecture. Ironwood uses OS 2.0 section-based architecture throughout.

**Research findings (accessed 2026-11-07):**
- Source: https://shopify.dev/docs/storefronts/themes/store/requirements
- JSON templates are **mandatory** for all supported page types (index, product, collection, blog, article, cart, page, search, 404, list-collections). Exceptions: gift_card, password, customer account pages.
- Sections Everywhere is **required** â€” merchants must be able to add/remove/reorder sections on all JSON-templated pages via Theme Editor.
- Header and footer **section groups** are required â€” declared as `sections/header-group.json` and `sections/footer-group.json`, rendered via `{% sections 'header-group' %}` / `{% sections 'footer-group' %}` in `layout/theme.liquid`.
- App blocks (`"type": "@app"`) in the main product section and featured product section are **required**.
- Product info on main product section must be built as individual **blocks** (title, price, vendor, description, quantity, buy_buttons) so merchants and apps can reorder them.
- Custom Liquid section must be available on all templates.
- Block-first themes (Skeleton v2 architecture using `{% block %}` tags in layout) do **not** satisfy these requirements. They lack sections/, JSON templates, and section groups.

**Route chosen:** Build sections/, JSON templates, and header/footer section groups ourselves from Shopify documentation (Option B â€” no usable v2 release includes sections/ + JSON templates).

**Baseline route:** Hand-built OS 2.0 architecture (not from an older Skeleton tag). Skeleton v2 scaffolded via `shopify theme init` â†’ then all block-first files replaced with OS 2.0 sections + JSON templates + section groups authored from scratch.

**Shopify.dev references cited (all accessed 2026-11-07):**
- Mandatory templates, section groups, OS 2.0 compliance: https://shopify.dev/docs/storefronts/themes/store/requirements
- Section schema, blocks, section groups: https://shopify.dev/docs/storefronts/themes/architecture/sections
- App blocks (Theme App Extensions): https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/app-blocks

**Applied in Phase 0 Batch 0 (2026-11-07):**
- Created `sections/` directory with: header.liquid, footer.liquid, announcement-bar.liquid, custom-liquid.liquid, main-index.liquid, main-product.liquid, main-collection.liquid, main-blog.liquid, main-article.liquid, main-cart.liquid, main-page.liquid, main-search.liquid, main-404.liquid, main-list-collections.liquid
- Created `sections/header-group.json` and `sections/footer-group.json`
- Replaced all `.liquid` templates with `.json` templates (10 templates)
- Rewired `layout/theme.liquid` to use `{% sections 'header-group' %}` / `{% sections 'footer-group' %}`
- Removed v2 demo files: blocks/hello-world.liquid, blocks/liquid-tips.liquid, assets/liquid-tips.js, assets/shoppy-x-ray.svg
- Added missing snippets: icon.liquid, price.liquid, product-card.liquid, pagination.liquid
- Updated locales (en.default.json, en.default.schema.json) with all required keys
- shopify theme check: **44 files, 0 offenses** âœ…

**Rules and specs unaffected:** `03-shopify-architecture.md` already specifies OS 2.0 architecture (SHP-001, SHP-025). No spec updates needed. `blocks/container.liquid`, `blocks/header.liquid`, `blocks/footer.liquid` are retained as they are valid Shopify block files and do not conflict with sections.

**Status:** RESOLVED.

---

## ADR-012 â€” Screenshot / Visual QA Tool Chain

**Date:** 2026-11-07
**Decision:** For visual QA screenshots, use the **Antigravity browser subagent** as the primary tool. If unavailable, fall back to the existing Puppeteer v25.16.0 install at `C:\Users\Ashirvad\AppData\Local\Temp\pup-qa` (never add Puppeteer to theme folder or its package files). Record each fallback use in this ADR. the browser subagent runs in a separate Chrome profile with no storefront-password cookie, so the owner starts the preview with `shopify theme dev --store theme-dev-frptbhox --store-password <password>`. The password is never written to any file, commit or status entry.

**Reason:** User confirmed Puppeteer is installed and loads. Keeping it outside the theme prevents package contamination and Theme Store policy issues.

**Fallback uses:**
- Batch 2a (2026-11-08): owner performed browser checks manually; the browser subagent cannot pass the dev store storefront password, so the owner runs all browser/console QA for sessions where the dev server requires --store-password.

**Status:** ACCEPTED.

---

All 5 questions answered by user on 2026-11-07:

| # | Question | Decision |
|---|---|---|
| Q1 | Theme name? | "Ironwood" â€” verify uniqueness Phase 12 (ADR-009) |
| Q2 | Theme Store vs private distribution? | Theme Store submission â€” verify eligibility requirements Phase 0 âœ“ verified |
| Q3 | Dev store available? | YES â€” theme-dev-frptbhox |
| Q4 | GSAP approved? | Native CSS/WAAPI default; GSAP approved for Phase 8 pending Phase 0 research âœ“ cleared |
| Q5 | Asset/photo policy? | No photographic assets in theme package; SVG/CSS placeholders only; demo photos documented separately (ADR-010) |

---

## ADR-014 â€” JavaScript: Flat Asset Naming, Module Loading Strategy, Locale String Bridge

**Date:** 2026-11-08
**Status:** Accepted
**Phase:** 2
**Sources:** JS-001â€“019, S2Â§4, S4Â§10, ADR-002

### Decision

#### 1. Flat Asset Naming Scheme

`assets/` is a flat directory (Shopify constraint â€” no subdirectories). JS file naming conventions:

| Prefix | Purpose | Example |
|---|---|---|
| `theme.js` | Global entry point (single file) | `theme.js` |
| `core--{name}.js` | Foundation modules (non-component) | `core--base-element.js`, `core--events.js` |
| `component--{name}.js` | Web Components (extend HTMLElement) | `component--drawer.js` |
| `feature--{name}.js` | Complex multi-component features | `feature--predictive-search.js` |
| `util--{name}.js` | Pure utility functions | `util--format-money.js` |
| `dev--{name}.js` | REMOVE-BEFORE-RELEASE dev tools | `dev--test-harness.js` |

Logical grouping is conceptual only (not directory structure): core/, components/, features/, utils/. See JS-004â€“005.

#### 2. Module Loading Strategy

- All JS files use ES module syntax (`export`/`import`). No CommonJS, no UMD, no IIFE bundles.
- Entry `theme.js` loaded with `<script type="module">`. ES modules are deferred by specification â€” no `defer` attribute needed, but harmless if added.
- Static module graph for all Phase 2 core/component files. No dynamic `import()` in Phase 2 (added only in Phase 3+ where justified by feature laziness).
- **No external CDN.** All assets served from Shopify CDN via `asset_url`. No `unpkg`, `jsDelivr`, or similar.
- Critical-path interactions (e.g., skip-to-content) use HTML/CSS progressive enhancement â€” not JS. JS enhances, never gatekeeps.
- Heavy features (Phase 3+) may use dynamic `import()` on user interaction to avoid loading unused code. Document each usage in the relevant batch checkpoint.

#### 3. Locale String Strategy (JS i18n Bridge)

**Problem:** JS must never hard-code customer-facing UI strings. Liquid `{{ 'key' | t }}` is unavailable inside `.js` files.

**Solution:** `snippets/theme-i18n.liquid` renders a `<script type="application/json" id="theme-i18n">` block containing Liquid-translated strings as a JSON object. `theme.js` reads this once at bootstrap:

```js
const i18nEl = document.getElementById('theme-i18n');
window.themeI18n = i18nEl ? JSON.parse(i18nEl.textContent) : {};
```

- All JS locale keys live under `js.*` namespace in `locales/en.default.json`.
- JS components access strings via `window.themeI18n.accessibility.close` etc.
- The snippet is rendered once per page load in `layout/theme.liquid` before `theme.js`.
- No JS string is ever hard-coded in English. If a key is missing, components fall back to an empty string or omit the label gracefully.

### Alternatives Considered

- **Liquid `{% javascript %}` blocks in sections:** Only available within section files; not suitable for shared utilities.
- **Data attributes on elements:** More verbose, harder to maintain for many strings.
- **Global Liquid variable assignment:** Cannot be accessed in external `.js` files.

### Consequences

- Locale strings are always translated via Shopify's native i18n system.
- Adding a new JS string requires: (1) add to `locales/en.default.json` under `js.*`, (2) add to `snippets/theme-i18n.liquid`, (3) reference via `window.themeI18n`.
- Zero external dependencies in Phase 2 JS engine.



---

## ADR-015 — Recently-Viewed Consent Decision (2026-11-08)

**Date:** 2026-11-08
**Decision:** Recently-viewed product identifiers stored in localStorage are gated behind `canPersistNonEssential()` from `core--privacy.js`, which requires the Shopify Customer Privacy API to be available AND `preferencesProcessingAllowed()` to return true.

**Reasoning:**
- Recently-viewed stores product handles and timestamps in localStorage (API-029, API-030). These are non-sensitive public identifiers, but storage falls under "preferences" consent in Shopify's consent taxonomy.
- Safe default: when the Customer Privacy API is absent (dev environment, pre-consent), storage is denied. The recently-viewed section degrades gracefully (shows nothing).
- We do not gate recently-viewed behind analytics consent because product browsing history is not analytics data; it is a UX preference.
- We do not implement our own consent prompts. The store's native Shopify Privacy banner manages the consent lifecycle.

**Alternatives considered:**
- Always persist (rejected: does not meet QA-020 requirements without consent check).
- Gate behind analyticsConsented() (rejected: incorrect consent category for preference data).
- Use sessionStorage unconditionally (considered: session-scoped browsing state may be acceptable without consent in some jurisdictions, but to remain conservative and compliant across all Shopify markets we require preferences consent for any persistent or session storage of product browsing data in Phase 2; this can be relaxed per-region in Phase 10 after legal review).

**Status:** ACCEPTED — pending Phase 10 legal/privacy audit.

---

## ADR-016 — Agent Knowledge Upgrade: Shopify Platform Reference Skills (2026-11-08)

**Context:** Ironwood theme development requires reliable, structured Shopify platform knowledge covering Liquid, the Ajax API, and data flow. Prior to this ADR, no skill held verified platform facts; agents relied on general knowledge which risks hallucinated properties, filter signatures, and API shapes.

**Decision:** Create three agent skills containing verified Shopify platform reference material sourced directly from shopify.dev official documentation (accessed 2026-11-08 via .md endpoints):

- **`shopify-liquid-expert`** — Liquid syntax, all Tier-1 objects (product, variant, collection, cart, line_item, image, section, block, request, routes, shop, customer, paginate, filter), Tier-1 tags/filters (render, paginate, form, schema, image_url, image_tag, json, money, t, url_for_type, within), forms reference, metafields/metaobjects/dynamic sources.
- **`shopify-ajax-api-expert`** — All Ajax API endpoints, cart payload/response shapes (add.js, change.js, update.js, clear.js, cart.js), product JSON, predictive search, recommendations, section rendering API, request engineering patterns (locale routing, AbortController, JSON vs FormData, race conditions, reconciliation).
- **`shopify-data-flow-state-expert`** — 15-stage data pipeline (Liquid → HTML → JS → Ajax → state → UI), form/FormData comparison, serialisation and null handling, metafield type-to-JS mapping, storage rules, worked examples.

**Precedence order:**
1. Official shopify.dev documentation (overrides everything)
2. Skill reference files (verified facts, with source URL and date)
3. Project specs/ADRs (design decisions — not restated in skills)
4. General model knowledge (use only when nothing above covers it; mark UNVERIFIED)

**Coverage tiers:**
- **Tier 0** (names only): Complete name index of all Liquid objects, filters, and tags in `liquid-index.md`.
- **Tier 1** (verified depth): All objects and APIs Ironwood phases 3–7 require — documented with types, nil behaviour, and gotchas.
- **Tier 2** (not covered): `order`, `transaction`, `gift_card`, `fulfillment`, `company` (B2B), `brand` detail, cart shipping rate API details, `tablerow` tag, HTML output tags (`{% style %}`, `{% javascript %}`), all Color filters depth, all Math filter edge cases, Admin API, Storefront GraphQL API.

**How to refresh:**
- Each reference file carries its `Date verified` header.
- Re-verify any reference file before beginning a phase that depends on it (e.g. re-verify `liquid-metafields.md` before Phase 6; re-verify `cart-api.md` and `section-rendering.md` before Phase 4).
- When Shopify announces a Liquid or Ajax API change, re-fetch the affected doc page and update the relevant reference file, noting new verification date.
- Verification method: fetch `https://shopify.dev/docs/api/liquid/...` or `https://shopify.dev/docs/api/ajax/...` — try `.md` endpoint first (cheaper). Record the URL and date in the reference file header.

**Status:** ACCEPTED

## ADR-017 -- Colour Palette Presets & Contrast Gate (2026-12-24)
**Decision:** Ship three colour presets in `config/settings_data.json`: A "Foundry" (default), B "Workshop", and C "Slate".
**Mapping:** 8 new colour settings join Colors; `snippets/css-variables.liquid` emits all roles without renames; `assets/tokens.css` uses zero-specificity `:where(:root)` Foundry fallbacks (loaded after `css-variables.liquid`).
**Copper rule:** Fills, underlines, focus on paper only (never text on paper; never non-text on mineral1); button = copper fill + ink label (hover copper-hover).
**Gate:** `tests/node/palette-contrast.test.mjs` enforces WCAG >= 4.5:1 (text) and >= 3.0:1 (UI) per preset.
**Deferred:** Fonts deferred to Batch 3F (owner chooses heading/body handles in editor).
**Status:** ACCEPTED

## ADR-018 -- Foundry Typography: Barlow Condensed + IBM Plex Sans (2026-12-26)
**Decision:** Set heading font to Barlow Condensed (`barlow_condensed_n4`, weight `700`, scale `100`, case `none`) and body font to IBM Plex Sans (`ibm_plex_sans_n4`, scale `100`, line-height `160`), matching owner editor choices in defaults and all 3 presets.
**Loading:** `snippets/css-variables.liquid` loads the real configured heading weight via `font_modify: 'weight'` plus body regular and bold with `font_display: 'swap'`; heading stack includes `'Arial Narrow'` fallback.
**Rules:** Fluid `clamp()` heading tokens, `line-height` 1.05 (h1-h2) / 1.15 (h3-h6), `letter-spacing: 0.01em`, `text-wrap: balance`; `tabular-nums` on price/quantity/totals; uppercase labels use body family, 12px, weight 600, `--label-letter-spacing: 0.08em`.
**Status:** ACCEPTED (live verified on Foundry 1440/360; `layout/theme.liquid:21` preloads unused `n4`, guarded).

## ADR-019 -- Variant Selection via Option Values and Section Rendering (2026-12-27)
**Decision:** Product variant selection uses Liquid `product.options_with_values` and `product_option_value` paired with Section Rendering requests carrying `section_id` and `option_values`.
**Rules:**
- Do not emit full variant JSON payloads or loop `product.variants` in Liquid or JS for availability resolution (removes `resolveVariant` and `getOptionAvailability`).
- When the fetched option combination resolves to a null variant, render an unavailable state rather than falling back to another variant.
- Do not ship a separate no-JS variant picker fallback in Phase 4C; update the canonical URL with `?variant=` via `replaceState` (dropping `section_id` and `option_values`).
**Status:** ACCEPTED

## ADR-020 -- Quick View Satisfies ECM-010/011 (No Inline Quick Shop) (2026-12-30)
**Decision:** Multi-variant, gift-card, and selling-plan product cards use Quick View (`sections/quick-view.liquid` + `ironwood-quick-view`) rather than an inline quick-shop variant selector directly inside the card grid. Single-variant available standard products retain direct one-click quick add (`ironwood-product-form`).
**Reasoning:** Keeps product cards scannable and uniform without duplicating option-picker state inside dense grids; reuses `snippets/product-block.liquid` server-side with `data-update-url="false"` and falls back cleanly to the PDP link without JS or on fetch error.
**Status:** ACCEPTED (owner decision, Batch P6-BIG).

## ADR-021 -- Vendor Embla Carousel 8.6.0 and PhotoSwipe 5.4.4 (2026-12-31)
**Decision:** Vendor exactly two MIT-licensed libraries verbatim into `assets/` from npm published ES modules: `embla-carousel` 8.6.0 (`vendor--embla-carousel.js`) for the synced product media slideshow and thumbnails, and `photoswipe` 5.4.4 (`vendor--photoswipe-lightbox.js`, `vendor--photoswipe.js`, `vendor--photoswipe.css`) for lazy-loaded full-screen zoom.
**Rules:**
- No CDN loading, no edits to upstream library files, no other third-party libraries.
- `lightGallery` is disallowed due to GPL/commercial licensing.
- Dynamic `import()` loads Embla according to the theme gallery loading setting and loads PhotoSwipe core only on first zoom open.
- SHA-256 checksums are pinned in `tests/node/gallery-g01-vendor.test.mjs` and license texts are recorded in `docs/THIRD-PARTY-LICENSES.md`.
**Status:** ACCEPTED (owner decision, Batch Gallery).
