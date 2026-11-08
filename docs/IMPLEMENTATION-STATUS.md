# IMPLEMENTATION STATUS

**Current Phase:** 1 — VISUALLY_VERIFIED
**Last Updated:** 2026-11-08
**Last Commit:** `891d712` docs(adr): ADR-013 add spec-04 citation + split trigger; ADR-011 add baseline route + shopify.dev URLs

---

## Status Ladder

`NOT_STARTED → IN_PROGRESS → CODE_WRITTEN → INTEGRATED → VISUALLY_VERIFIED → FUNCTIONALLY_VERIFIED → REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

---

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A ✓ Batch B ✓ Batch 0 (ADR-011) ✓ — all committed |
| 1 | Core Architecture & Global Config | VISUALLY_VERIFIED | Sub-batch A ✓ Sub-batch B ✓ (WIP commit + locale fix). Gate: manual Theme Editor colour + font round-trip. 1 flow UNVERIFIED(layout width — no browser tool). theme check: 57 files, 0 offenses ✅ |
| 2 | JS Engine & Reusable Components | NOT_STARTED | — |
| 3 | Global Shell & Navigation | NOT_STARTED | — |
| 4 | Commerce Engine | NOT_STARTED | — |
| 5 | Product Discovery | NOT_STARTED | — |
| 6 | Industry-Specific System | NOT_STARTED | — |
| 7 | Page Templates | NOT_STARTED | Customer stub sections are PLACEHOLDER — full implementation here |
| 8 | Advanced Visual Design & Motion | NOT_STARTED | — |
| 9 | Merchant Customisation & Locales | NOT_STARTED | — |
| 10 | Perf / A11y / SEO / Privacy Audit | NOT_STARTED | — |
| 11 | Functional & Cross-Browser Testing | NOT_STARTED | — |
| 12 | Theme Store Submission Prep | NOT_STARTED | — |

---

## Current Batch INTENT

**Session 5 — Status reconciliation + locale fix + ADR updates + Phase 1 gate (2026-11-08)**

Task 1: Reconcile Sub-batch B (tokens.css, layout load order, CSS ADR, customer stubs, locale keys) and manual gate evidence in IMPLEMENTATION-STATUS.md.
Task 2: Fix theme check: 24 `TranslationKeyExists` errors (customer stub sections used `customer.*` prefix; locale has `customers.*`). Re-run → 0 offenses.
Task 3: ADR-013 — added spec-04 citation and explicit split trigger (~400 lines / Phase 2 FOUC / Phase 10 Lighthouse).
Task 4: ADR-011 — added baseline route description and all three shopify.dev requirement URLs.
Task 5: QA-SMOKE.md Phase 1 flows filled in with gate evidence. Phase 1 advanced to VISUALLY_VERIFIED. NEXT TASK set to Phase 2 batch 1.

---

## Phase 1 — VISUALLY_VERIFIED (2026-11-08)

### Sub-batch B — Completed (WIP commit `1d3a326` + locale fix `7828378`)

| File | Action | Notes |
|---|---|---|
| `assets/tokens.css` | CREATED | Static non-settings tokens: z-index scale, shadow scale, radius/spacing scales, transition presets |
| `assets/base.css` | UPDATED | Minor additions from Sub-batch B session |
| `layout/theme.liquid` | UPDATED | Load order: css-variables.liquid (inline) → critical.css (preload) → tokens.css → base.css |
| `docs/ARCHITECTURE-DECISIONS.md` | ADDED ADR-013 | CSS architecture: file split by responsibility; load order; why base.css not split |
| `sections/main-customers-*.liquid` (×7) | CREATED | **PLACEHOLDER stubs** — owned by Phase 7 (Page Templates). NOT DONE. |
| `locales/en.default.json` | UPDATED | `customers.*` namespace keys for all 7 customer stubs |
| `locales/en.default.schema.json` | UPDATED | Schema t: keys for all customer sections |
| `docs/qa-evidence/phase1/` | SCREENSHOTS | home/collection/product at 390×844 and 1440×900 (Puppeteer ADR-012 fallback, session 3) |
| `docs/qa-evidence/phase1/gate-before.png` | ADDED (untracked) | Phase 1 gate: Theme Editor before colour+font change |
| `docs/qa-evidence/phase1/gate-after.png` | ADDED (untracked) | Phase 1 gate: Theme Editor after colour+font change — preview updated ✓ |

**typography.css and layout.css:** NOT created — ADR-013 decision: `base.css` already sectioned by responsibility; splitting deferred to Phase 10 or when trigger conditions met.

### Customer Stub Sections — PLACEHOLDER

> These sections are minimal stubs to satisfy the required `templates/customers/*.json` template files. They are **not Phase 1 deliverables**. Phase 7 (Page Templates) owns the full customer account flow implementation. Status: PLACEHOLDER, not DONE.

### Phase 1 Gate Evidence

| Flow | Status | Evidence |
|---|---|---|
| Colour setting → CSS tokens site-wide | VERIFIED | gate-before.png / gate-after.png (page background change) |
| Font setting → typography site-wide | VERIFIED | gate-before.png / gate-after.png (heading font change) |
| Layout width setting → responsive layout | UNVERIFIED(no-browser-tool) | Defer to Phase 2 visual QA |
| CSS variables at `:root` | VERIFIED | Preview updated → css-variables.liquid inline style confirmed |
| Theme Editor global panel loads | VERIFIED | Manual — no errors reported |

### ADR-013 — CSS Architecture Updates (2026-11-08)

- Added: cite spec 04 CSS architecture boundaries (each responsibility layer is an optional extract, not mandatory separate file)
- Added: explicit split trigger — extract when: (a) base.css > ~400 lines, OR (b) Phase 2+ component causes measurable FOUC/render-blocking, OR (c) Phase 10 Lighthouse flags CSS payload as bottleneck

### ADR-011 — OS 2.0 Baseline Route + URLs (2026-11-08)

- Added: baseline route description — hand-built from scratch after Skeleton v2 init; not from an older Skeleton tag
- Added: all three shopify.dev reference URLs — requirements, sections architecture, app-blocks

### Validation

- `shopify theme check`: **57 files, 0 offenses** ✅ (after locale namespace fix)
- theme check exit code: 0

---

## Phase 1 Batch 1b — CODE_WRITTEN (2026-11-07)

### Files Created/Modified

| File | Action | Notes |
|---|---|---|
| `assets/base.css` | REPLACED | Ironwood base styles: typography scale, links, form elements, buttons (.btn), layout utils (.page-width, .section-padding), a11y utilities (.visually-hidden, .skip-to-content, .focusable), icon, reduced-motion guard |

### Validation

- `shopify theme check`: **44 files, 0 offenses** ✅

---

## Phase 1 / Sub-batch A Recovery — CODE_WRITTEN (2026-11-08)

### Recovery Commit — Uncommitted Work from Session 3

| File | Action | Notes |
|---|---|---|
| `blocks/container.liquid` | DELETED | Skeleton v2 block-first leftover — uses `{% block %}` tag and `.block-container` class, incompatible with OS 2.0 |
| `blocks/footer.liquid` | DELETED | Skeleton v2 leftover |
| `blocks/header.liquid` | DELETED | Skeleton v2 leftover |
| `assets/critical.css` | UPDATED | Removed `.block-container` grid; added scroll-lock, text-wrap, comment documenting removal |
| `templates/page.contact.json` | ADDED (untracked) | Contact page template |
| `templates/customers/account.json` | CREATED | Minimal — section stub disabled (section not yet built) |
| `templates/customers/login.json` | CREATED | Minimal stub |
| `templates/customers/register.json` | CREATED | Minimal stub |
| `templates/customers/addresses.json` | CREATED | Minimal stub |
| `templates/customers/order.json` | CREATED | Minimal stub |
| `templates/customers/reset_password.json` | CREATED | Minimal stub |
| `templates/customers/activate_account.json` | CREATED | Minimal stub |

### ADR-011 Follow-up

- **Baseline route used:** Hand-built OS 2.0 architecture (not from an older Skeleton tag). Skeleton v2 scaffolded via `shopify theme init` → then all block-first files replaced with OS 2.0 sections + JSON templates + section groups.
- **Shopify.dev Theme Store requirement pages cited:**
  - https://shopify.dev/docs/storefronts/themes/store/requirements (accessed 2026-11-07) — mandatory templates, section groups, OS 2.0 compliance
  - https://shopify.dev/docs/storefronts/themes/architecture/sections (accessed 2026-11-07) — section schema, blocks, section groups
  - https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/app-blocks (accessed 2026-11-07) — app blocks support

### Visual QA Evidence (from session 3, Puppeteer fallback per ADR-012)

- Screenshots in `docs/qa-evidence/phase1/`: home, collection, product at 390×844 and 1440×900 — all success: true, 0 console errors
- User confirmed: home loads ✓, product loads ✓, collection loads ✓, Theme Editor opens ✓, Add section works ✓

### Template Inventory

| Required Template | Status |
|---|---|
| `templates/index.json` | ✓ present |
| `templates/product.json` | ✓ present |
| `templates/collection.json` | ✓ present |
| `templates/list-collections.json` | ✓ present |
| `templates/cart.json` | ✓ present |
| `templates/search.json` | ✓ present |
| `templates/page.json` | ✓ present |
| `templates/page.contact.json` | ✓ present (was untracked) |
| `templates/blog.json` | ✓ present |
| `templates/article.json` | ✓ present |
| `templates/404.json` | ✓ present |
| `templates/password.liquid` | ✓ present |
| `templates/gift_card.liquid` | ✓ present |
| `templates/customers/account.json` | ✓ created |
| `templates/customers/login.json` | ✓ created |
| `templates/customers/register.json` | ✓ created |
| `templates/customers/addresses.json` | ✓ created |
| `templates/customers/order.json` | ✓ created |
| `templates/customers/reset_password.json` | ✓ created |
| `templates/customers/activate_account.json` | ✓ created |

### Skeleton v2 Sweep Results

| Pattern | Locations checked | Result |
|---|---|---|
| `.block-container` | layout/, snippets/, assets/ | CLEAN (comment only in critical.css) |
| `{% block` / `{% partial` | layout/, snippets/, sections/ | CLEAN |
| `liquid-tips`, `hello-world` | all source dirs | CLEAN |
| `.welcome`, `.highlight` | all source dirs | CLEAN |
| `blocks/*.liquid` | blocks/ dir | DELETED (dir removed) |

---

## Phase 1 Batch 1a — CODE_WRITTEN (2026-11-07)

### Files Created/Modified

| File | Action |
|---|---|
| `config/settings_schema.json` | REPLACED — Full Ironwood schema (562 lines): colours, dark scheme, status, typography, layout, spacing, buttons, inputs, cards, header, footer, cart, product, motion, social |
| `config/settings_data.json` | REPLACED — Ironwood defaults (all schema IDs present) |
| `locales/en.default.json` | EXPANDED — full locale keys: 404, blog, cart, collection, general, product, pagination, sections |
| `locales/en.default.schema.json` | REPLACED — full schema translation strings |

---

## Phase 0 Batch 0 (ADR-011) — CODE_WRITTEN (2026-11-07)

### Architecture Reconciliation: Block-First → OS 2.0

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
| `templates/*.json` (10) | CREATED — replaced all .liquid templates |
| `snippets/icon.liquid` | CREATED |
| `snippets/price.liquid` | CREATED |
| `snippets/product-card.liquid` | CREATED |
| `snippets/pagination.liquid` | CREATED |
| `snippets/meta-tags.liquid` | CREATED |
| `snippets/image.liquid` | CREATED |
| `snippets/css-variables.liquid` | REPLACED — full Ironwood CSS token output |
| `layout/theme.liquid` | REPLACED — OS 2.0 layout with section groups |
| `blocks/hello-world.liquid` | DELETED |
| `blocks/liquid-tips.liquid` | DELETED |
| `assets/liquid-tips.js` | DELETED |
| `assets/shoppy-x-ray.svg` | DELETED |
| `docs/ARCHITECTURE-DECISIONS.md` | ADDED ADR-011 |
| `AGENTS.md` | ADDED polling + screenshots rules |

### theme check: **44 files, 0 offenses** ✅

---

## Phase 0 Batch B — COMPLETED (2026-11-07, commit e612f21)

Shopify Skeleton Theme scaffolded into workspace. 26 files, 0 offenses.

---

## Phase 0 Batch A — COMPLETED (2026-11-07, commit 1b5660c)

Environment verified, ADRs resolved, open questions answered, AGENTS.md updated.

---

## NEXT TASK

**Phase 2 / Batch 2a — JS Engine & Reusable Components**

Read spec `docs/specs/02-js-architecture.md` (and SPEC-MAP.md for routing). First batch per phased roadmap:

1. `assets/core--theme.js` — theme bootstrap: DOM-ready guard, global event bus or simple PubSub, section event helpers (`shopify:section:load/unload`), scroll-lock utility.
2. `assets/core--utils.js` — shared utilities: debounce, throttle, `fetchWithRetry`, `formatMoney`, `trapFocus`.
3. `assets/component--modal.js` — base Modal Web Component (accessible, keyboard-managed, reduced-motion aware, editor-event support).
4. Run theme check. Lint JS (if eslint available). Commit `phase2/batch-2a: JS engine bootstrap and modal component`.

---

## Open Issues

- Phase 1: "Changing layout width setting updates responsive layout" — UNVERIFIED(no-browser-tool); verify at Phase 2 visual QA.
- Phase 1 gate screenshots (`gate-before.png`, `gate-after.png`) — untracked in git; commit separately or add to `.shopifyignore` exclusion review.
- ADR-006 (product-ID search) — deferred to Phase 6.
- Theme name uniqueness ("Ironwood") — deferred to Phase 12.
- `shopify theme check --version` returns `unknown` — not an error; works correctly.

---

## Unverified Items

| Item | Reason | Resolve When |
|---|---|---|
| Phase 1: layout width responsive layout flow | No browser tool this session | Phase 2 visual QA |
| Product-ID search `/search?type=product&q=id:...` | Requires real dev store | Phase 6 |
| Theme name "Ironwood" uniqueness | Deferred per user instruction | Phase 12 |

---

## Log (Last 3 Batches)

**Session 5 — Status + locale fix + ADR updates (2026-11-08)**
- Locale namespace: 7 customer stub sections fixed `customer.*` → `customers.*`; 24 errors → 0 offenses ✅
- ADR-013: added spec-04 citation + explicit split trigger (~400 lines / Phase 2 FOUC / Phase 10 Lighthouse)
- ADR-011: added baseline route + all 3 shopify.dev URLs
- QA-SMOKE.md: Phase 1 flows filled in with gate evidence (4/5 VERIFIED, 1 UNVERIFIED)
- Phase 1 advanced: IN_PROGRESS → VISUALLY_VERIFIED
- NEXT TASK: Phase 2 / Batch 2a

**Phase 1 / Sub-batch B (WIP commit `1d3a326`) — CODE_WRITTEN (2026-11-08)**
- `assets/tokens.css` created (z-index, shadows, radii, transitions)
- `layout/theme.liquid` load order defined
- ADR-013 added (CSS architecture)
- 7 customer stub sections created (PLACEHOLDER, owned by Phase 7)
- Locale keys added for all customer stubs
- shopify theme check: 24 errors (locale namespace mismatch — fixed this session)

**Phase 1 / Batch 1b (partial) — CODE_WRITTEN (2026-11-07)**
- `assets/base.css` replaced with full Ironwood base styles
- shopify theme check: 44 files, 0 offenses ✅
