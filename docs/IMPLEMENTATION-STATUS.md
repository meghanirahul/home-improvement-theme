# IMPLEMENTATION STATUS

**Current Phase:** 1 — IN_PROGRESS
**Last Updated:** 2026-11-07
**Last Commit:** `c22db25` docs: record commit hash 6b7e30c in status

---

## Status Ladder

`NOT_STARTED → IN_PROGRESS → CODE_WRITTEN → INTEGRATED → VISUALLY_VERIFIED → FUNCTIONALLY_VERIFIED → REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

---

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A ✓ Batch B ✓ Batch 0 (ADR-011) ✓ — all committed |
| 1 | Core Architecture & Global Config | IN_PROGRESS | Batch 1a ✓ Batch 1b PARTIAL — base.css only; tokens/typography/layout CSS + visual checks outstanding |
| 2 | JS Engine & Reusable Components | NOT_STARTED | — |
| 3 | Global Shell & Navigation | NOT_STARTED | — |
| 4 | Commerce Engine | NOT_STARTED | — |
| 5 | Product Discovery | NOT_STARTED | — |
| 6 | Industry-Specific System | NOT_STARTED | — |
| 7 | Page Templates | NOT_STARTED | — |
| 8 | Advanced Visual Design & Motion | NOT_STARTED | — |
| 9 | Merchant Customisation & Locales | NOT_STARTED | — |
| 10 | Perf / A11y / SEO / Privacy Audit | NOT_STARTED | — |
| 11 | Functional & Cross-Browser Testing | NOT_STARTED | — |
| 12 | Theme Store Submission Prep | NOT_STARTED | — |

---

## Current Batch INTENT

**Session 4 — Sub-batch A recovery commit + B + C (2026-11-08)**

Sub-batch A (recovery commit): Commit uncommitted work from last session — blocks/ Skeleton v2 deletion (container.liquid, footer.liquid, header.liquid), critical.css Skeleton cleanup, page.contact.json untracked template. Screenshots already in docs/qa-evidence/phase1/ (0 console errors, success: true for home/collection/product at 390×844 and 1440×900). ADR-011 follow-up: hand-built OS 2.0 architecture (not from Skeleton tag), shopify.dev URLs cited below.
Sub-batch B: CSS architecture — create tokens.css (static non-settings tokens: z-index, shadows, breakpoints), typography.css (type-scale helpers), layout.css (grid/container helpers); define load order in theme.liquid; confirm no duplicated resets; run theme check.
Sub-batch C: Phase 1 gate — settings_data.json round-trip colour + heading font change, screenshot before/after at 1440×900, advance status ladder INTEGRATED → VISUALLY_VERIFIED, add Phase 1 critical flows to QA-SMOKE.md.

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

## Phase 1 Batch 1b — CODE_WRITTEN (2026-11-07)

### Files Created/Modified

| File | Action | Notes |
|---|---|---|
| `assets/base.css` | REPLACED | Ironwood base styles: typography scale, links, form elements, buttons (.btn), layout utils (.page-width, .section-padding), a11y utilities (.visually-hidden, .skip-to-content, .focusable), icon, reduced-motion guard |

### Remaining for Batch 1b (Phase 1 → INTEGRATED)

- `assets/tokens.css` — static CSS custom property declarations (supplement to css-variables.liquid for non-settings tokens)
- `assets/typography.css` — type scale helpers
- `assets/layout.css` — grid/container/section-spacing helpers
- Visual screenshots at 7 viewports — UNVERIFIED(no-browser-tool); use Antigravity browser subagent or Puppeteer fallback (ADR-012)

### Validation

- `shopify theme check`: **44 files, 0 offenses** ✅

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

**Phase 1 / Batch 1b (remaining) → INTEGRATED**

1. Create `assets/tokens.css` — static non-settings design tokens (z-index scale, shadow scale, breakpoints as custom media).
2. Create `assets/typography.css` — type scale utility classes.
3. Create `assets/layout.css` — grid, container, section-spacing helpers.
4. Visual screenshots at 7 viewports — use Antigravity browser subagent or Puppeteer fallback at `C:\Users\Ashirvad\AppData\Local\Temp\pup-qa`.
5. Run theme check.
6. Commit `phase1/batch-1b-remaining: tokens, typography, layout css`.

---

## Open Issues

- Phase 1 CSS files `tokens.css`, `typography.css`, `layout.css` — not yet written.
- Visual verification at target viewports — UNVERIFIED(no-browser-tool-confirmed-available).
- ADR-006 (product-ID search) — deferred to Phase 6.
- Theme name uniqueness ("Ironwood") — deferred to Phase 12.
- `shopify theme check --version` returns `unknown` — not an error; works correctly.

---

## Unverified Items

| Item | Reason | Resolve When |
|---|---|---|
| Visual verification at 7 viewports | No browser tool confirmed available | Phase 1 (next session — use Antigravity browser subagent or Puppeteer fallback) |
| Product-ID search `/search?type=product&q=id:...` | Requires real dev store | Phase 6 |
| Theme name "Ironwood" uniqueness | Deferred per user instruction | Phase 12 |

---

## Log (Last 3 Batches)

**Phase 1 / Batch 1b (partial) — CODE_WRITTEN (2026-11-07)**
- `assets/base.css` replaced with full Ironwood base styles (typography, links, forms, buttons, layout utils, a11y, reduced-motion)
- shopify theme check: 44 files, 0 offenses ✅
- Remaining: tokens.css, typography.css, layout.css, visual screenshots

**Phase 1 / Batch 1a — CODE_WRITTEN (2026-11-07)**
- settings_schema.json (562 lines), settings_data.json, locales expanded
- shopify theme check: 44 files, 0 offenses ✅

**Phase 0 / Batch 0 — CODE_WRITTEN (2026-11-07) [ADR-011]**
- 14 sections, 2 section groups, 10 JSON templates, 6 snippets created
- layout/theme.liquid rewired to OS 2.0 section groups
- v2 demo files removed
- shopify theme check: 44 files, 0 offenses ✅
