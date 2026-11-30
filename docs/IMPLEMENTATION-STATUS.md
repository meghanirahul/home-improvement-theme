# IMPLEMENTATION STATUS

**Current Phase:** 2 ? IN_PROGRESS
**Last Updated:** 2026-11-30
**Last Commit:** fix(10.3+11.3+12): contract-attrs test; H19 rewrite; H10 finally; H14 SKIP reason (0c16db7)

---

## Status Ladder

`NOT_STARTED ? IN_PROGRESS ? CODE_WRITTEN ? INTEGRATED ? VISUALLY_VERIFIED ? FUNCTIONALLY_VERIFIED ? REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

---

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A ? Batch B ? Batch 0 (ADR-011) ? ? all committed |
| 1 | Core Architecture & Global Config | DONE | Sub-batch A ? Sub-batch B ?. Gate: all 5 flows VERIFIED (layout width owner-verified manual 2026-11-08). theme check: 57 files, 0 offenses ?. Tagged: phase1 |
| 2 | JS Engine & Reusable Components | CODE_WRITTEN / UNVERIFIED | 2a INTEGRATED; 2b FUNCTIONALLY_VERIFIED; 2c CODE_WRITTEN; 2d CODE_WRITTEN; 2e CODE_WRITTEN; 2f CODE_WRITTEN; 2g CODE_WRITTEN; 2h (gate-5 fixes) CODE_WRITTEN. Gate attempt 4 = FAIL (H6 + block-select). Gate attempt 5 = BLOCKED pending owner browser run (H0-L1 + D1 probe). |
| 3 | Global Shell & Navigation | NOT_STARTED | ? |
| 4 | Commerce Engine | NOT_STARTED | ? |
| 5 | Product Discovery | NOT_STARTED | ? |
| 6 | Industry-Specific System | NOT_STARTED | ? |
| 7 | Page Templates | NOT_STARTED | Customer stub sections are PLACEHOLDER ? full implementation here |
| 8 | Advanced Visual Design & Motion | NOT_STARTED | ? |
| 9 | Merchant Customisation & Locales | NOT_STARTED | ? |
| 10 | Perf / A11y / SEO / Privacy Audit | NOT_STARTED | ? |
| 11 | Functional & Cross-Browser Testing | NOT_STARTED | ? |
| 12 | Theme Store Submission Prep | NOT_STARTED | ? |

---

## KNOWLEDGE UPGRADE (2026-11-08)

Skill A shopify-liquid-expert: DONE ? SKILL.md + 6 refs (index, core, objects, tags-filters, forms, metafields). Commit 27a1bae.
Skill B shopify-ajax-api-expert: DONE ? SKILL.md + 5 refs (index, cart-api, product-search, section-rendering, request-patterns). Commit de56f0c.
Skill C shopify-data-flow-state-expert: DONE ? SKILL.md + 4 refs (data-flow-chain, form-formdata, serialization, worked-examples). Commit f08c46f.
Routing edits: DONE ? liquid-sections-blocks.md, api-state-storage.md, settings-locales.md, SPEC-MAP.md, shopify-section-author description. ADR-016 added.
Source: shopify.dev official docs (.md endpoints), 2026-11-08. Re-verify before Phase 3 (Liquid), Phase 4 (Ajax API), Phase 6 (metafields).
---

## Current Batch INTENT

**Session 17 - Batch 2h / Gate Attempt 5 Fixes -- CODE_WRITTEN (2026-11-30)**

Gate attempt 4 = FAIL (H6 CSS specificity; real-editor block select). Spec: docs/BATCH-2H-SPEC.md.
All code/doc fixes committed. Gate attempt 5 = BLOCKED on owner browser run.

| Fix | Commit | Status |
|-----|--------|--------|
| TODO-0 gate-attempt-4 owner evidence | 7dc21a8 | DONE |
| BATCH-2H-SPEC.md created | 6077b45 | DONE |
| 10.0 H6 static diagnosis | (this doc) | DONE |
| 11.0 block-select static diagnosis | (this doc) | DONE |
| 10.1 H6 runtime probe | b575287 | DONE |
| 10.2 H6 CSS fix (specificity) | 2c39404 | DONE |
| 10.3 contract-attrs.test.mjs | 0c16db7 | DONE |
| 11.1 design-mode probe | 3b30784 | DONE |
| 11.2 shopify_attributes in harness Liquid | fd55549 | DONE |
| 11.3 H19 rewrite (HARNESS-WEAK) | 0c16db7 | DONE |
| 12a H10 toast cleanup in finally | 0c16db7 | DONE |
| 12b H14 SKIP reason | 0c16db7 | DONE |
| 13 LEDGER + STATUS | this commit | DONE |

**BLOCKED -- Gate attempt 5 requires owner to:**
1. Hard-reload harness page in Theme Editor preview (dev store theme-dev-frptbhox).
2. Run `IronwoodHarness.run()` in F12 console -- paste results box output here.
3. Click one accordion block + one tab block in Theme Editor -- paste `IronwoodProbeLog` / D1 output.
4. Run `IronwoodHarness.compare()` -- confirm listenerOk=true.

Node tests: 103/103 PASS. Theme check: 62 files, 0 offenses.

## Phase 2 Sub-Batch Plan

### Batch 2a ? JS Engine Core (THIS BATCH)
**Deliverables:** ADR (naming, loading, locale-string strategy), `assets/theme.js` (bootstrap entry), `assets/core--base-element.js` (BaseElement class + registration helper + safe-init), `assets/core--events.js` (custom event names + dispatch helpers), `assets/core--utils.js` (DOM helpers, debounce, throttle, uid, focus trap, live-region announcer), `assets/core--editor.js` (Theme Editor event bridge), locale keys for JS-emitted strings, layout/theme.liquid `<script type="module">` wiring, `docs/JAVASCRIPT-ARCHITECTURE.md`, `docs/WEB-COMPONENTS.md`.
**Gate sub-check:** theme check 0 offenses; preview loads, 0 console errors; no duplicate registration on section reload.

### Batch 2b ? Shared Services (request layer, cache, storage, privacy utility)
**Deliverables:** `assets/core--request.js` (fetch wrapper, AbortController, error handling per QA-022?023), `assets/core--cache.js` (TTL cache, key/max-entries), `assets/core--storage.js` (namespaced localStorage/sessionStorage wrappers per API-023?025), `assets/core--privacy.js` (Customer Privacy API bridge per QA-017?020).
**Gate sub-check:** theme check 0 offenses; storage namespace pattern verified; cart mutations never aborted (API-012).

### Batch 2c ? UI Primitives: dialog, drawer, accordion, tabs
**Deliverables:** `assets/component--dialog.js`, `assets/component--drawer.js`, `assets/component--accordion.js`, `assets/component--tabs.js`. Each: extends BaseElement, full lifecycle, focus trap (dialog/drawer), keyboard nav, reduced-motion, editor events, locale keys.
**Gate sub-check:** theme check 0 offenses; each component survives section reload without duplicate registration.

### Batch 2d ? Remaining Components + test harness + Phase 2 gate
**Deliverables:** `assets/component--quantity-selector.js`, `assets/component--toast.js`, `assets/component--loading-indicator.js`, `assets/component--responsive-media.js`. Dev-only test harness `assets/dev--test-harness.js` ? **REMOVE-BEFORE-RELEASE** (listed in `.shopifyignore` and tracked in IMPLEMENTATION-STATUS). Full Phase 2 gate: RDM-012, all QA-019?021, QA-022?024, QA-025?026 checks. Update QA-SMOKE.md Phase 2 flows. Commit `phase2/done`.

---

## Phase 2 / Batch 2a ? INTEGRATED (2026-11-08)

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

- `shopify theme check`: **58 files, 0 offenses** ? (2026-11-08)
- Locale JSON valid ? ? `js.accessibility` namespace: loading, close, open, quantity_increase, quantity_decrease, error_generic
- `layout/theme.liquid` wired: `theme-i18n` snippet + `theme.js` module script ?
- No duplicate `customElements.define()` ? all registration via `registerElement()` guard ?
- Browser console / editor reload: **VERIFIED** owner-verified (manual) 2026-11-08 ? see QA-SMOKE.md Phase 2 / Batch 2a Flows

### Batch 2a Status: INTEGRATED (console QA pending ? will advance to FUNCTIONALLY_VERIFIED on browser confirmation)

---

## Phase 1 ? DONE (2026-11-08)

### Sub-batch B ? Completed (WIP commit `1d3a326` + locale fix `7828378`)

| File | Action | Notes |
|---|---|---|
| `assets/tokens.css` | CREATED | Static non-settings tokens: z-index scale, shadow scale, radius/spacing scales, transition presets |
| `assets/base.css` | UPDATED | Minor additions from Sub-batch B session |
| `layout/theme.liquid` | UPDATED | Load order: css-variables.liquid (inline) ? critical.css (preload) ? tokens.css ? base.css |
| `docs/ARCHITECTURE-DECISIONS.md` | ADDED ADR-013 | CSS architecture: file split by responsibility; load order; why base.css not split |
| `sections/main-customers-*.liquid` (?7) | CREATED | **PLACEHOLDER stubs** ? owned by Phase 7 (Page Templates). NOT DONE. |
| `locales/en.default.json` | UPDATED | `customers.*` namespace keys for all 7 customer stubs |
| `locales/en.default.schema.json` | UPDATED | Schema t: keys for all customer sections |
| `docs/qa-evidence/phase1/` | SCREENSHOTS | home/collection/product at 390?844 and 1440?900 (Puppeteer ADR-012 fallback, session 3) |
| `docs/qa-evidence/phase1/gate-before.png` | ADDED (untracked) | Phase 1 gate: Theme Editor before colour+font change |
| `docs/qa-evidence/phase1/gate-after.png` | ADDED (untracked) | Phase 1 gate: Theme Editor after colour+font change ? preview updated ? |

**typography.css and layout.css:** NOT created ? ADR-013 decision: `base.css` already sectioned by responsibility; splitting deferred to Phase 10 or when trigger conditions met.

### Customer Stub Sections ? PLACEHOLDER

> These sections are minimal stubs to satisfy the required `templates/customers/*.json` template files. They are **not Phase 1 deliverables**. Phase 7 (Page Templates) owns the full customer account flow implementation. Status: PLACEHOLDER, not DONE.

### Phase 1 Gate Evidence ? PASSED (all flows VERIFIED)

| Flow | Status | Evidence |
|---|---|---|
| Colour setting ? CSS tokens site-wide | VERIFIED | gate-before.png / gate-after.png (page background change) |
| Font setting ? typography site-wide | VERIFIED | gate-before.png / gate-after.png (heading font change) |
| Layout width setting ? responsive layout | **owner-verified (manual)** | Theme Editor ? Layout ? all width options tested by owner, 2026-11-08 |
| CSS variables at `:root` | VERIFIED | Preview updated ? css-variables.liquid inline style confirmed |
| Theme Editor global panel loads | VERIFIED | Manual ? no errors reported |
| `shopify theme check` 0 offenses | VERIFIED | 57 files, 0 offenses (2026-11-08) |

### Git Tag: `phase1`

### ADR-013 ? CSS Architecture Updates (2026-11-08)

- Added: cite spec 04 CSS architecture boundaries (each responsibility layer is an optional extract, not mandatory separate file)
- Added: explicit split trigger ? extract when: (a) base.css > ~400 lines, OR (b) Phase 2+ component causes measurable FOUC/render-blocking, OR (c) Phase 10 Lighthouse flags CSS payload as bottleneck

### ADR-011 ? OS 2.0 Baseline Route + URLs (2026-11-08)

- Added: baseline route description ? hand-built from scratch after Skeleton v2 init; not from an older Skeleton tag
- Added: all three shopify.dev reference URLs ? requirements, sections architecture, app-blocks

### Validation

- `shopify theme check`: **57 files, 0 offenses** ? (after locale namespace fix)
- theme check exit code: 0

---

## Phase 1 Batch 1b ? CODE_WRITTEN (2026-11-07)

### Files Created/Modified

| File | Action | Notes |
|---|---|---|
| `assets/base.css` | REPLACED | Ironwood base styles: typography scale, links, form elements, buttons (.btn), layout utils (.page-width, .section-padding), a11y utilities (.visually-hidden, .skip-to-content, .focusable), icon, reduced-motion guard |

### Validation

- `shopify theme check`: **44 files, 0 offenses** ?

---

## Phase 1 / Sub-batch A Recovery ? CODE_WRITTEN (2026-11-08)

### Recovery Commit ? Uncommitted Work from Session 3

| File | Action | Notes |
|---|---|---|
| `blocks/container.liquid` | DELETED | Skeleton v2 block-first leftover ? uses `{% block %}` tag and `.block-container` class, incompatible with OS 2.0 |
| `blocks/footer.liquid` | DELETED | Skeleton v2 leftover |
| `blocks/header.liquid` | DELETED | Skeleton v2 leftover |
| `assets/critical.css` | UPDATED | Removed `.block-container` grid; added scroll-lock, text-wrap, comment documenting removal |
| `templates/page.contact.json` | ADDED (untracked) | Contact page template |
| `templates/customers/account.json` | CREATED | Minimal ? section stub disabled (section not yet built) |
| `templates/customers/login.json` | CREATED | Minimal stub |
| `templates/customers/register.json` | CREATED | Minimal stub |
| `templates/customers/addresses.json` | CREATED | Minimal stub |
| `templates/customers/order.json` | CREATED | Minimal stub |
| `templates/customers/reset_password.json` | CREATED | Minimal stub |
| `templates/customers/activate_account.json` | CREATED | Minimal stub |

### ADR-011 Follow-up

- **Baseline route used:** Hand-built OS 2.0 architecture (not from an older Skeleton tag). Skeleton v2 scaffolded via `shopify theme init` ? then all block-first files replaced with OS 2.0 sections + JSON templates + section groups.
- **Shopify.dev Theme Store requirement pages cited:**
  - https://shopify.dev/docs/storefronts/themes/store/requirements (accessed 2026-11-07) ? mandatory templates, section groups, OS 2.0 compliance
  - https://shopify.dev/docs/storefronts/themes/architecture/sections (accessed 2026-11-07) ? section schema, blocks, section groups
  - https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/app-blocks (accessed 2026-11-07) ? app blocks support

### Visual QA Evidence (from session 3, Puppeteer fallback per ADR-012)

- Screenshots in `docs/qa-evidence/phase1/`: home, collection, product at 390?844 and 1440?900 ? all success: true, 0 console errors
- User confirmed: home loads ?, product loads ?, collection loads ?, Theme Editor opens ?, Add section works ?

### Template Inventory

| Required Template | Status |
|---|---|
| `templates/index.json` | ? present |
| `templates/product.json` | ? present |
| `templates/collection.json` | ? present |
| `templates/list-collections.json` | ? present |
| `templates/cart.json` | ? present |
| `templates/search.json` | ? present |
| `templates/page.json` | ? present |
| `templates/page.contact.json` | ? present (was untracked) |
| `templates/blog.json` | ? present |
| `templates/article.json` | ? present |
| `templates/404.json` | ? present |
| `templates/password.liquid` | ? present |
| `templates/gift_card.liquid` | ? present |
| `templates/customers/account.json` | ? created |
| `templates/customers/login.json` | ? created |
| `templates/customers/register.json` | ? created |
| `templates/customers/addresses.json` | ? created |
| `templates/customers/order.json` | ? created |
| `templates/customers/reset_password.json` | ? created |
| `templates/customers/activate_account.json` | ? created |

### Skeleton v2 Sweep Results

| Pattern | Locations checked | Result |
|---|---|---|
| `.block-container` | layout/, snippets/, assets/ | CLEAN (comment only in critical.css) |
| `{% block` / `{% partial` | layout/, snippets/, sections/ | CLEAN |
| `liquid-tips`, `hello-world` | all source dirs | CLEAN |
| `.welcome`, `.highlight` | all source dirs | CLEAN |
| `blocks/*.liquid` | blocks/ dir | DELETED (dir removed) |

---

## Phase 1 Batch 1a ? CODE_WRITTEN (2026-11-07)

### Files Created/Modified

| File | Action |
|---|---|
| `config/settings_schema.json` | REPLACED ? Full Ironwood schema (562 lines): colours, dark scheme, status, typography, layout, spacing, buttons, inputs, cards, header, footer, cart, product, motion, social |
| `config/settings_data.json` | REPLACED ? Ironwood defaults (all schema IDs present) |
| `locales/en.default.json` | EXPANDED ? full locale keys: 404, blog, cart, collection, general, product, pagination, sections |
| `locales/en.default.schema.json` | REPLACED ? full schema translation strings |

---

## Phase 0 Batch 0 (ADR-011) ? CODE_WRITTEN (2026-11-07)

### Architecture Reconciliation: Block-First ? OS 2.0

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
| `templates/*.json` (10) | CREATED ? replaced all .liquid templates |
| `snippets/icon.liquid` | CREATED |
| `snippets/price.liquid` | CREATED |
| `snippets/product-card.liquid` | CREATED |
| `snippets/pagination.liquid` | CREATED |
| `snippets/meta-tags.liquid` | CREATED |
| `snippets/image.liquid` | CREATED |
| `snippets/css-variables.liquid` | REPLACED ? full Ironwood CSS token output |
| `layout/theme.liquid` | REPLACED ? OS 2.0 layout with section groups |
| `blocks/hello-world.liquid` | DELETED |
| `blocks/liquid-tips.liquid` | DELETED |
| `assets/liquid-tips.js` | DELETED |
| `assets/shoppy-x-ray.svg` | DELETED |
| `docs/ARCHITECTURE-DECISIONS.md` | ADDED ADR-011 |
| `AGENTS.md` | ADDED polling + screenshots rules |

### theme check: **44 files, 0 offenses** ?

---

## Phase 0 Batch B ? COMPLETED (2026-11-07, commit e612f21)

Shopify Skeleton Theme scaffolded into workspace. 26 files, 0 offenses.

---

## Phase 0 Batch A ? COMPLETED (2026-11-07, commit 1b5660c)

Environment verified, ADRs resolved, open questions answered, AGENTS.md updated.

---

## Phase 2 / Batch 2b-1 ? INTEGRATED (2026-11-08)

### core--request.js (Node-tested)

| File | Action | Notes |
|---|---|---|
| `assets/core--request.js` | FIXED + INTEGRATED | Bug fixed: catch block deleted newer GET entry; guarded by seq-check. Node tests: 4/4 PASS. theme check: 59 files, 0 offenses. |

---

## Phase 2 / Batch 2b ? FUNCTIONALLY_VERIFIED (2026-11-21, owner-verified manual)

Owner ran 7/7 F12 console checks PASS: abort/stale, oldest-entry eviction, TTL expiry, versioned write/read, corrupted-JSON recovery, fallback flag, privacy safe default. Snapshot: apiAvailable:false, all categories false. Scope: those 7 checks only. Not REGRESSION_VERIFIED. See QA-SMOKE.md ? Batch 2b for evidence and known gaps.

---

## Phase 2 / Batch 2b-2 - INTEGRATED (2026-11-08)

### core--cache.js, core--storage.js, core--privacy.js (all Node-tested)

| File | Action | Notes |
|---|---|---|
| `assets/core--request.js` | FIX (Step 2 guard) | abort() unguarded delete removed - catch block in get() owns cleanup via seq guard. |
| `assets/core--cache.js` | VERIFIED existing | TTL, max-entry eviction, validator, in-flight dedup. Node: 8/8 PASS. |
| `assets/core--storage.js` | VERIFIED existing | Namespace key shape, corrupted-JSON recovery, quota fallback, entry limit. Node: 6/6 PASS. |
| `assets/core--privacy.js` | VERIFIED existing | Safe default absent API, consent gates, throws safe default. Node: 12/12 PASS. ADR-015: recently-viewed gated behind preferencesConsented. |

**theme check:** 59 files, 0 offenses

**Untested in Node (require browser/network):** timeout path, HTTP error status codes, invalid JSON response body, customer-safe error message rendering.

---

## Phase 2 / Batch 2b-3 ? DONE (committed in e77a89e, 2026-11-08)

All 4 deliverables were completed and committed in the wip(phase2) commit:
- docs/REQUEST-LIFECYCLE.md ?
- docs/STORAGE-STRATEGY.md ?
- docs/API-ERROR-HANDLING.md ?
- docs/QA-SMOKE.md ? Batch 2b console test section added ?

---

## NEXT TASK

**Phase 2 / Batch 2c ? UI Primitives**

Per sub-batch plan: `assets/component--dialog.js`, `assets/component--drawer.js`, `assets/component--accordion.js`, `assets/component--tabs.js`. Each extends BaseElement, full lifecycle, focus trap (dialog/drawer), keyboard nav, reduced-motion, editor events, locale keys.

Gate sub-check: theme check 0 offenses; each component survives section reload without duplicate registration.


## Phase 2 / Batch 2c ? CODE_WRITTEN (2026-11-21)

### Files Created / Modified

| File | Action | Notes |
|---|---|---|
| `assets/component--dialog.js` | CREATED | IronwoodDialog: modal dialog, focus trap, scroll-lock, Escape key, trigger binding, DIALOG_OPENED/CLOSED events |
| `assets/component--drawer.js` | CREATED | IronwoodDrawer: slide-in drawer, focus trap, scroll-lock, overlay click, DRAWER_OPENED/CLOSED events |
| `assets/component--accordion.js` | CREATED | IronwoodAccordion: disclosure/accordion, exclusive mode, Arrow/Home/End keys, prefers-reduced-motion |
| `assets/component--tabs.js` | CREATED | IronwoodTabs: ARIA tabs, Arrow Left/Right/Home/End, panel show/hide, prefers-reduced-motion |
| `locales/en.default.json` | UPDATED | js.dialog.close, js.drawer.close, js.accordion.expand/collapse, js.tabs.label (committed in batch-2c-prep) |
| `snippets/theme-i18n.liquid` | UPDATED | Matching i18n bridge keys (committed in batch-2c-prep) |

### Validation

- `shopify theme check`: **59 files, 0 offenses** (2026-11-21)
- All imports resolve: core--base-element.js, core--events.js, core--utils.js - FOUND
- Brace balance: all 4 files OK
- Registration guard: `registerElement()` used in all 4 (no raw `customElements.define()`)
- BaseElement extended: all 4 use `init()` lifecycle hook + `signal` for AbortController
- Focus trap: dialog and drawer use `trapFocus()` from core--utils.js
- Keyboard nav: accordion (Up/Down/Home/End), tabs (Left/Right/Home/End)
- prefers-reduced-motion: accordion + tabs set `data-reduced-motion` attribute on match
- Scroll-lock: dialog + drawer add/remove `.scroll-locked` on `<html>`
- Editor events: triggers re-bound on `theme:section:reinit`; disconnectedCallback releases trap/scroll-lock
- Browser console / editor reload: **UNVERIFIED** - pending browser subagent QA

### Batch 2c Status: CODE_WRITTEN (DOM behaviour UNVERIFIED ? pending 2d harness; browser QA pending)

Commit: `fdce9d7` phase2/batch-2c

---

## NEXT TASK

**Phase 2 / Batch 2d ? Remaining Components + test harness + Phase 2 gate**

Per sub-batch plan: `component--quantity-selector.js`, `component--toast.js`, `component--loading-indicator.js`, `component--responsive-media.js`, dev-only `dev--test-harness.js` (REMOVE-BEFORE-RELEASE, listed in `.shopifyignore`). Full Phase 2 gate: RDM-012, all QA-019?021, QA-022?024, QA-025?026 checks. Update QA-SMOKE.md Phase 2 flows. Commit `phase2/done`.

