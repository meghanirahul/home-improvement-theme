# IMPLEMENTATION STATUS

**Current Phase:** 2 â€” IN_PROGRESS
**Last Updated:** 2026-11-08
**Last Commit:** phase2/batch-2a: JS engine core (complete)

---

## Status Ladder

`NOT_STARTED â†’ IN_PROGRESS â†’ CODE_WRITTEN â†’ INTEGRATED â†’ VISUALLY_VERIFIED â†’ FUNCTIONALLY_VERIFIED â†’ REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

---

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A âœ“ Batch B âœ“ Batch 0 (ADR-011) âœ“ â€” all committed |
| 1 | Core Architecture & Global Config | DONE | Sub-batch A âœ“ Sub-batch B âœ“. Gate: all 5 flows VERIFIED (layout width owner-verified manual 2026-11-08). theme check: 57 files, 0 offenses âœ…. Tagged: phase1 |
| 2 | JS Engine & Reusable Components | IN_PROGRESS | Batch 2a CODE_WRITTEN+INTEGRATED â€” console/editor QA pending (browser subagent) |
| 3 | Global Shell & Navigation | NOT_STARTED | â€” |
| 4 | Commerce Engine | NOT_STARTED | â€” |
| 5 | Product Discovery | NOT_STARTED | â€” |
| 6 | Industry-Specific System | NOT_STARTED | â€” |
| 7 | Page Templates | NOT_STARTED | Customer stub sections are PLACEHOLDER â€” full implementation here |
| 8 | Advanced Visual Design & Motion | NOT_STARTED | â€” |
| 9 | Merchant Customisation & Locales | NOT_STARTED | â€” |
| 10 | Perf / A11y / SEO / Privacy Audit | NOT_STARTED | â€” |
| 11 | Functional & Cross-Browser Testing | NOT_STARTED | â€” |
| 12 | Theme Store Submission Prep | NOT_STARTED | â€” |

---

## Current Batch INTENT

**Session 6 â€” Phase 1 close + Phase 2 start + Batch 2a JS engine core (2026-11-08)**

Task 0: Close Phase 1 â€” record owner-verified layout width in QA-SMOKE.md and IMPLEMENTATION-STATUS.md. Advance Phase 1 to DONE. Git tag phase1.
Task 1: Phase 2 reconciliation â€” S3Â§P2, S2Â§4-5, S4Â§10-13, S5Â§8-10 via COVERAGE-MAP. Missing IDs added: RDM-012a (QA-022â€“024 failure resilience) and RDM-012b (QA-025â€“026 security/deps). Sub-batch plan written below.
Task 2: Batch 2a â€” JS engine core: ADR, base element class, registration helper, safe-init wrapper, event conventions, DOM/a11y/debounce utilities, Theme Editor bridge, locale wiring, layout/theme.liquid integration.

---

## Phase 2 Sub-Batch Plan

### Batch 2a â€” JS Engine Core (THIS BATCH)
**Deliverables:** ADR (naming, loading, locale-string strategy), `assets/theme.js` (bootstrap entry), `assets/core--base-element.js` (BaseElement class + registration helper + safe-init), `assets/core--events.js` (custom event names + dispatch helpers), `assets/core--utils.js` (DOM helpers, debounce, throttle, uid, focus trap, live-region announcer), `assets/core--editor.js` (Theme Editor event bridge), locale keys for JS-emitted strings, layout/theme.liquid `<script type="module">` wiring, `docs/JAVASCRIPT-ARCHITECTURE.md`, `docs/WEB-COMPONENTS.md`.
**Gate sub-check:** theme check 0 offenses; preview loads, 0 console errors; no duplicate registration on section reload.

### Batch 2b â€” Shared Services (request layer, cache, storage, privacy utility)
**Deliverables:** `assets/core--request.js` (fetch wrapper, AbortController, error handling per QA-022â€“023), `assets/core--cache.js` (TTL cache, key/max-entries), `assets/core--storage.js` (namespaced localStorage/sessionStorage wrappers per API-023â€“025), `assets/core--privacy.js` (Customer Privacy API bridge per QA-017â€“020).
**Gate sub-check:** theme check 0 offenses; storage namespace pattern verified; cart mutations never aborted (API-012).

### Batch 2c â€” UI Primitives: dialog, drawer, accordion, tabs
**Deliverables:** `assets/component--dialog.js`, `assets/component--drawer.js`, `assets/component--accordion.js`, `assets/component--tabs.js`. Each: extends BaseElement, full lifecycle, focus trap (dialog/drawer), keyboard nav, reduced-motion, editor events, locale keys.
**Gate sub-check:** theme check 0 offenses; each component survives section reload without duplicate registration.

### Batch 2d â€” Remaining Components + test harness + Phase 2 gate
**Deliverables:** `assets/component--quantity-selector.js`, `assets/component--toast.js`, `assets/component--loading-indicator.js`, `assets/component--responsive-media.js`. Dev-only test harness `assets/dev--test-harness.js` â€” **REMOVE-BEFORE-RELEASE** (listed in `.shopifyignore` and tracked in IMPLEMENTATION-STATUS). Full Phase 2 gate: RDM-012, all QA-019â€“021, QA-022â€“024, QA-025â€“026 checks. Update QA-SMOKE.md Phase 2 flows. Commit `phase2/done`.

---

## Phase 2 / Batch 2a â€” INTEGRATED (2026-11-08)

### Files Created / Modified

| File | Action | Notes |
|---|---|---|
| `assets/theme.js` | CREATED | Entry point: double-init guard, i18n bridge read, safeInit() wrapper, EditorBridge boot |
| `assets/core--base-element.js` | CREATED | BaseElement class + registerElement() guard |
| `assets/core--events.js` | CREATED | EVENTS constants + dispatch() helper |
| `assets/core--utils.js` | CREATED | debounce, throttle, uid, qs, qsa, trapFocus, announce |
| `assets/core--editor.js` | CREATED | Theme Editor bridge: section:load/unload/reorder, block:select/deselect |
| `snippets/theme-i18n.liquid` | CREATED | JSON locale bridge snippet |
| `locales/en.default.json` | UPDATED | Added `js.accessibility.*` keys (6 keys) |
| `layout/theme.liquid` | UPDATED | Added `{% render 'theme-i18n' %}` + `theme.js` module script before </body> |
| `docs/JAVASCRIPT-ARCHITECTURE.md` | CREATED | Full JS architecture reference |
| `docs/WEB-COMPONENTS.md` | CREATED | Web Component authoring guide |
| `docs/ARCHITECTURE-DECISIONS.md` | UPDATED | ADR-014 added (naming, loading, locale strategy) |

### Validation

- `shopify theme check`: **58 files, 0 offenses** âœ… (2026-11-08)
- Locale JSON valid âœ… â€” `js.accessibility` namespace: loading, close, open, quantity_increase, quantity_decrease, error_generic
- `layout/theme.liquid` wired: `theme-i18n` snippet + `theme.js` module script âœ…
- No duplicate `customElements.define()` â€” all registration via `registerElement()` guard âœ…
- Browser console / editor reload: **VERIFIED** owner-verified (manual) 2026-11-08 — see QA-SMOKE.md Phase 2 / Batch 2a Flows

### Batch 2a Status: INTEGRATED (console QA pending â†’ will advance to FUNCTIONALLY_VERIFIED on browser confirmation)

---

## Phase 1 â€” DONE (2026-11-08)

### Sub-batch B â€” Completed (WIP commit `1d3a326` + locale fix `7828378`)

| File | Action | Notes |
|---|---|---|
| `assets/tokens.css` | CREATED | Static non-settings tokens: z-index scale, shadow scale, radius/spacing scales, transition presets |
| `assets/base.css` | UPDATED | Minor additions from Sub-batch B session |
| `layout/theme.liquid` | UPDATED | Load order: css-variables.liquid (inline) â†’ critical.css (preload) â†’ tokens.css â†’ base.css |
| `docs/ARCHITECTURE-DECISIONS.md` | ADDED ADR-013 | CSS architecture: file split by responsibility; load order; why base.css not split |
| `sections/main-customers-*.liquid` (Ã—7) | CREATED | **PLACEHOLDER stubs** â€” owned by Phase 7 (Page Templates). NOT DONE. |
| `locales/en.default.json` | UPDATED | `customers.*` namespace keys for all 7 customer stubs |
| `locales/en.default.schema.json` | UPDATED | Schema t: keys for all customer sections |
| `docs/qa-evidence/phase1/` | SCREENSHOTS | home/collection/product at 390Ã—844 and 1440Ã—900 (Puppeteer ADR-012 fallback, session 3) |
| `docs/qa-evidence/phase1/gate-before.png` | ADDED (untracked) | Phase 1 gate: Theme Editor before colour+font change |
| `docs/qa-evidence/phase1/gate-after.png` | ADDED (untracked) | Phase 1 gate: Theme Editor after colour+font change â€” preview updated âœ“ |

**typography.css and layout.css:** NOT created â€” ADR-013 decision: `base.css` already sectioned by responsibility; splitting deferred to Phase 10 or when trigger conditions met.

### Customer Stub Sections â€” PLACEHOLDER

> These sections are minimal stubs to satisfy the required `templates/customers/*.json` template files. They are **not Phase 1 deliverables**. Phase 7 (Page Templates) owns the full customer account flow implementation. Status: PLACEHOLDER, not DONE.

### Phase 1 Gate Evidence â€” PASSED (all flows VERIFIED)

| Flow | Status | Evidence |
|---|---|---|
| Colour setting â†’ CSS tokens site-wide | VERIFIED | gate-before.png / gate-after.png (page background change) |
| Font setting â†’ typography site-wide | VERIFIED | gate-before.png / gate-after.png (heading font change) |
| Layout width setting â†’ responsive layout | **owner-verified (manual)** | Theme Editor â†’ Layout â†’ all width options tested by owner, 2026-11-08 |
| CSS variables at `:root` | VERIFIED | Preview updated â†’ css-variables.liquid inline style confirmed |
| Theme Editor global panel loads | VERIFIED | Manual â€” no errors reported |
| `shopify theme check` 0 offenses | VERIFIED | 57 files, 0 offenses (2026-11-08) |

### Git Tag: `phase1`

### ADR-013 â€” CSS Architecture Updates (2026-11-08)

- Added: cite spec 04 CSS architecture boundaries (each responsibility layer is an optional extract, not mandatory separate file)
- Added: explicit split trigger â€” extract when: (a) base.css > ~400 lines, OR (b) Phase 2+ component causes measurable FOUC/render-blocking, OR (c) Phase 10 Lighthouse flags CSS payload as bottleneck

### ADR-011 â€” OS 2.0 Baseline Route + URLs (2026-11-08)

- Added: baseline route description â€” hand-built from scratch after Skeleton v2 init; not from an older Skeleton tag
- Added: all three shopify.dev reference URLs â€” requirements, sections architecture, app-blocks

### Validation

- `shopify theme check`: **57 files, 0 offenses** âœ… (after locale namespace fix)
- theme check exit code: 0

---

## Phase 1 Batch 1b â€” CODE_WRITTEN (2026-11-07)

### Files Created/Modified

| File | Action | Notes |
|---|---|---|
| `assets/base.css` | REPLACED | Ironwood base styles: typography scale, links, form elements, buttons (.btn), layout utils (.page-width, .section-padding), a11y utilities (.visually-hidden, .skip-to-content, .focusable), icon, reduced-motion guard |

### Validation

- `shopify theme check`: **44 files, 0 offenses** âœ…

---

## Phase 1 / Sub-batch A Recovery â€” CODE_WRITTEN (2026-11-08)

### Recovery Commit â€” Uncommitted Work from Session 3

| File | Action | Notes |
|---|---|---|
| `blocks/container.liquid` | DELETED | Skeleton v2 block-first leftover â€” uses `{% block %}` tag and `.block-container` class, incompatible with OS 2.0 |
| `blocks/footer.liquid` | DELETED | Skeleton v2 leftover |
| `blocks/header.liquid` | DELETED | Skeleton v2 leftover |
| `assets/critical.css` | UPDATED | Removed `.block-container` grid; added scroll-lock, text-wrap, comment documenting removal |
| `templates/page.contact.json` | ADDED (untracked) | Contact page template |
| `templates/customers/account.json` | CREATED | Minimal â€” section stub disabled (section not yet built) |
| `templates/customers/login.json` | CREATED | Minimal stub |
| `templates/customers/register.json` | CREATED | Minimal stub |
| `templates/customers/addresses.json` | CREATED | Minimal stub |
| `templates/customers/order.json` | CREATED | Minimal stub |
| `templates/customers/reset_password.json` | CREATED | Minimal stub |
| `templates/customers/activate_account.json` | CREATED | Minimal stub |

### ADR-011 Follow-up

- **Baseline route used:** Hand-built OS 2.0 architecture (not from an older Skeleton tag). Skeleton v2 scaffolded via `shopify theme init` â†’ then all block-first files replaced with OS 2.0 sections + JSON templates + section groups.
- **Shopify.dev Theme Store requirement pages cited:**
  - https://shopify.dev/docs/storefronts/themes/store/requirements (accessed 2026-11-07) â€” mandatory templates, section groups, OS 2.0 compliance
  - https://shopify.dev/docs/storefronts/themes/architecture/sections (accessed 2026-11-07) â€” section schema, blocks, section groups
  - https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/app-blocks (accessed 2026-11-07) â€” app blocks support

### Visual QA Evidence (from session 3, Puppeteer fallback per ADR-012)

- Screenshots in `docs/qa-evidence/phase1/`: home, collection, product at 390Ã—844 and 1440Ã—900 â€” all success: true, 0 console errors
- User confirmed: home loads âœ“, product loads âœ“, collection loads âœ“, Theme Editor opens âœ“, Add section works âœ“

### Template Inventory

| Required Template | Status |
|---|---|
| `templates/index.json` | âœ“ present |
| `templates/product.json` | âœ“ present |
| `templates/collection.json` | âœ“ present |
| `templates/list-collections.json` | âœ“ present |
| `templates/cart.json` | âœ“ present |
| `templates/search.json` | âœ“ present |
| `templates/page.json` | âœ“ present |
| `templates/page.contact.json` | âœ“ present (was untracked) |
| `templates/blog.json` | âœ“ present |
| `templates/article.json` | âœ“ present |
| `templates/404.json` | âœ“ present |
| `templates/password.liquid` | âœ“ present |
| `templates/gift_card.liquid` | âœ“ present |
| `templates/customers/account.json` | âœ“ created |
| `templates/customers/login.json` | âœ“ created |
| `templates/customers/register.json` | âœ“ created |
| `templates/customers/addresses.json` | âœ“ created |
| `templates/customers/order.json` | âœ“ created |
| `templates/customers/reset_password.json` | âœ“ created |
| `templates/customers/activate_account.json` | âœ“ created |

### Skeleton v2 Sweep Results

| Pattern | Locations checked | Result |
|---|---|---|
| `.block-container` | layout/, snippets/, assets/ | CLEAN (comment only in critical.css) |
| `{% block` / `{% partial` | layout/, snippets/, sections/ | CLEAN |
| `liquid-tips`, `hello-world` | all source dirs | CLEAN |
| `.welcome`, `.highlight` | all source dirs | CLEAN |
| `blocks/*.liquid` | blocks/ dir | DELETED (dir removed) |

---

## Phase 1 Batch 1a â€” CODE_WRITTEN (2026-11-07)

### Files Created/Modified

| File | Action |
|---|---|
| `config/settings_schema.json` | REPLACED â€” Full Ironwood schema (562 lines): colours, dark scheme, status, typography, layout, spacing, buttons, inputs, cards, header, footer, cart, product, motion, social |
| `config/settings_data.json` | REPLACED â€” Ironwood defaults (all schema IDs present) |
| `locales/en.default.json` | EXPANDED â€” full locale keys: 404, blog, cart, collection, general, product, pagination, sections |
| `locales/en.default.schema.json` | REPLACED â€” full schema translation strings |

---

## Phase 0 Batch 0 (ADR-011) â€” CODE_WRITTEN (2026-11-07)

### Architecture Reconciliation: Block-First â†’ OS 2.0

| File | Action |
|---|---|
| `sections/header.liquid` | CREATED |
| `sections/footer.liquid` | CREATED |
| `sections/announcement-bar.liquid` | CREATED |
| `sections/custom-liquid.liquid` | CREATED |
| `sections/main-index.liquid` | CREATED |
| `sections/main-product.liquid` | CREATED |
| `sections/main-collection.liquid` | CREATED |
| `sections/main-blog.liquid` | CREATED |
| `sections/main-article.liquid` | CREATED |
| `sections/main-cart.liquid` | CREATED |
| `sections/main-page.liquid` | CREATED |
| `sections/main-search.liquid` | CREATED |
| `sections/main-404.liquid` | CREATED |
| `sections/main-list-collections.liquid` | CREATED |
| `sections/header-group.json` | CREATED |
| `sections/footer-group.json` | CREATED |
| `templates/*.json` (10) | CREATED â€” replaced all .liquid templates |
| `snippets/icon.liquid` | CREATED |
| `snippets/price.liquid` | CREATED |
| `snippets/product-card.liquid` | CREATED |
| `snippets/pagination.liquid` | CREATED |
| `snippets/meta-tags.liquid` | CREATED |
| `snippets/image.liquid` | CREATED |
| `snippets/css-variables.liquid` | REPLACED â€” full Ironwood CSS token output |
| `layout/theme.liquid` | REPLACED â€” OS 2.0 layout with section groups |
| `blocks/hello-world.liquid` | DELETED |
| `blocks/liquid-tips.liquid` | DELETED |
| `assets/liquid-tips.js` | DELETED |
| `assets/shoppy-x-ray.svg` | DELETED |
| `docs/ARCHITECTURE-DECISIONS.md` | ADDED ADR-011 |
| `AGENTS.md` | ADDED polling + screenshots rules |

### theme check: **44 files, 0 offenses** âœ…

---

## Phase 0 Batch B â€” COMPLETED (2026-11-07, commit e612f21)

Shopify Skeleton Theme scaffolded into workspace. 26 files, 0 offenses.

---

## Phase 0 Batch A â€” COMPLETED (2026-11-07, commit 1b5660c)

Environment verified, ADRs resolved, open questions answered, AGENTS.md updated.

---

## NEXT TASK

**Phase 2 / Batch 2b â€” Shared Services**

After Batch 2a browser QA is confirmed:
1. `assets/core--request.js` â€” fetch wrapper, AbortController, timeout, error handling, dev diagnostics, never expose raw errors (API-009â€“015, QA-022â€“023).
2. `assets/core--cache.js` â€” TTL cache (key, max-entries, invalidation, locale-dependence per API-027â€“028).
3. `assets/core--storage.js` â€” namespaced localStorage/sessionStorage per API-023â€“025 namespace pattern `theme:{shop}:{locale}:{feature}:v1`, versioning, quota, corrupted-JSON fallback.
4. `assets/core--privacy.js` â€” Shopify Customer Privacy API bridge; analytics/marketing consent checks before any tracking (QA-017â€“020).
5. Run `shopify theme check`. Commit `phase2/batch-2b: shared services request+cache+storage+privacy`.

---

## Open Issues

- Phase 1: layout width â€” owner-verified (manual) 2026-11-08. Phase 1 advanced to DONE.
- Phase 1 gate screenshots (`gate-before.png`, `gate-after.png`) â€” untracked in git; commit separately or add to `.shopifyignore` exclusion review.
- ADR-006 (product-ID search) â€” deferred to Phase 6.
- Theme name uniqueness ("Ironwood") â€” deferred to Phase 12.
- `shopify theme check --version` returns `unknown` â€” not an error; works correctly.

---

## Unverified Items

| Item | Reason | Resolve When |
|---|---|---|
| Product-ID search `/search?type=product&q=id:...` | Requires real dev store | Phase 6 |
| Theme name "Ironwood" uniqueness | Deferred per user instruction | Phase 12 |

---

## Log (Last 3 Batches)

**Session 5 â€” Status + locale fix + ADR updates (2026-11-08)**
- Locale namespace: 7 customer stub sections fixed `customer.*` â†’ `customers.*`; 24 errors â†’ 0 offenses âœ…
- ADR-013: added spec-04 citation + explicit split trigger (~400 lines / Phase 2 FOUC / Phase 10 Lighthouse)
- ADR-011: added baseline route + all 3 shopify.dev URLs
- QA-SMOKE.md: Phase 1 flows filled in with gate evidence (4/5 VERIFIED, 1 UNVERIFIED)
- Phase 1 advanced: IN_PROGRESS â†’ VISUALLY_VERIFIED
- NEXT TASK: Phase 2 / Batch 2a

**Phase 1 / Sub-batch B (WIP commit `1d3a326`) â€” CODE_WRITTEN (2026-11-08)**
- `assets/tokens.css` created (z-index, shadows, radii, transitions)
- `layout/theme.liquid` load order defined
- ADR-013 added (CSS architecture)
- 7 customer stub sections created (PLACEHOLDER, owned by Phase 7)
- Locale keys added for all customer stubs
- shopify theme check: 24 errors (locale namespace mismatch â€” fixed this session)

**Phase 1 / Batch 1b (partial) â€” CODE_WRITTEN (2026-11-07)**
- `assets/base.css` replaced with full Ironwood base styles
- shopify theme check: 44 files, 0 offenses âœ…




