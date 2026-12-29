# Status History (Archived from IMPLEMENTATION-STATUS.md)

Moved during Batch TD.4 to keep `docs/IMPLEMENTATION-STATUS.md` compact. Do not read unless asked.

---

## KNOWLEDGE UPGRADE (2026-11-08)

Skill A shopify-liquid-expert: DONE ? SKILL.md + 6 refs (index, core, objects, tags-filters, forms, metafields). Commit 27a1bae.
Skill B shopify-ajax-api-expert: DONE ? SKILL.md + 5 refs (index, cart-api, product-search, section-rendering, request-patterns). Commit de56f0c.
Skill C shopify-data-flow-state-expert: DONE ? SKILL.md + 4 refs (data-flow-chain, form-formdata, serialization, worked-examples). Commit f08c46f.
Routing edits: DONE ? liquid-sections-blocks.md, api-state-storage.md, settings-locales.md, SPEC-MAP.md, shopify-section-author description. ADR-016 added.
Source: shopify.dev official docs (.md endpoints), 2026-11-08. Re-verify before Phase 3 (Liquid), Phase 4 (Ajax API), Phase 6 (metafields).

---

## Phase 2 Sub-Batch Plan

### Batch 2a ? JS Engine Core
Deliverables: ADR (naming, loading, locale-string strategy), `assets/theme.js`, `assets/core--base-element.js`, `assets/core--events.js`, `assets/core--utils.js`, `assets/core--editor.js`, locale keys for JS-emitted strings, `layout/theme.liquid` `<script type="module">` wiring, `docs/JAVASCRIPT-ARCHITECTURE.md`, `docs/WEB-COMPONENTS.md`.

### Batch 2b ? Shared Services
Deliverables: `assets/core--request.js`, `assets/core--cache.js`, `assets/core--storage.js`, `assets/core--privacy.js`.

### Batch 2c ? UI Primitives
Deliverables: `assets/component--dialog.js`, `assets/component--drawer.js`, `assets/component--accordion.js`, `assets/component--tabs.js`.

### Batch 2d ? Remaining Components + test harness + Phase 2 gate
Deliverables: `assets/component--quantity-selector.js`, `assets/component--toast.js`, `assets/component--loading-indicator.js`, `assets/component--responsive-media.js`, `assets/dev--test-harness.js` (REMOVE-BEFORE-RELEASE).

---

## Phase 2 / Batch 2a ? INTEGRATED (2026-11-08)

Files: `assets/theme.js`, `assets/core--base-element.js`, `assets/core--events.js`, `assets/core--utils.js`, `assets/core--editor.js`, `snippets/theme-i18n.liquid`, `locales/en.default.json` (`js.accessibility.*`), `layout/theme.liquid`, `docs/JAVASCRIPT-ARCHITECTURE.md`, `docs/WEB-COMPONENTS.md`, `docs/ARCHITECTURE-DECISIONS.md` (ADR-014).
Validation: `shopify theme check` 58 files, 0 offenses (2026-11-08). Browser console / editor reload owner-verified (manual) 2026-11-08.

---

## Phase 1 ? DONE (2026-11-08)

### Sub-batch B (WIP commit `1d3a326` + locale fix `7828378`)
Files: `assets/tokens.css`, `assets/base.css`, `layout/theme.liquid`, `docs/ARCHITECTURE-DECISIONS.md` (ADR-013), `sections/main-customers-*.liquid` (x7 PLACEHOLDER stubs owned by Phase 7), `locales/en.default.json`, `locales/en.default.schema.json`, `docs/qa-evidence/phase1/` (home/collection/product shots + gate-before/gate-after.png).
Gate: Colour setting, font setting, layout width (owner-verified manual 2026-11-08), CSS vars at `:root`, Theme Editor global panel, `shopify theme check` 57 files, 0 offenses. Git tag: `phase1`.
ADR-013 split triggers: base.css > ~400 lines, Phase 2+ FOUC/render-blocking, or Phase 10 Lighthouse CSS payload flag.
ADR-011: Hand-built OS 2.0 baseline after Skeleton v2 init; shopify.dev requirement/sections/app-blocks URLs cited.

### Phase 1 Batch 1b ? CODE_WRITTEN (2026-11-07)
`assets/base.css` replaced. `shopify theme check`: 44 files, 0 offenses.

### Phase 1 / Sub-batch A Recovery ? CODE_WRITTEN (2026-11-08)
Deleted Skeleton v2 `blocks/{container,footer,header}.liquid`. Updated `assets/critical.css`. Added `templates/page.contact.json` and 7 `templates/customers/*.json` stubs. All 21 required templates present; Skeleton v2 sweep clean.

### Phase 1 Batch 1a ? CODE_WRITTEN (2026-11-07)
Replaced `config/settings_schema.json` (562 lines), `config/settings_data.json`, `locales/en.default.schema.json`; expanded `locales/en.default.json`.

---

## Phase 0 Batch 0 (ADR-011) ? CODE_WRITTEN (2026-11-07)
Created OS 2.0 sections (`header`, `footer`, `announcement-bar`, `custom-liquid`, `main-*` x10), section groups (`header-group.json`, `footer-group.json`), 10 JSON templates, snippets (`icon`, `price`, `product-card`, `pagination`, `meta-tags`, `image`, `css-variables`), `layout/theme.liquid`. Deleted Skeleton v2 leftovers (`blocks/hello-world.liquid`, `blocks/liquid-tips.liquid`, `assets/liquid-tips.js`, `assets/shoppy-x-ray.svg`). Added ADR-011. `shopify theme check`: 44 files, 0 offenses.

## Phase 0 Batch B ? COMPLETED (2026-11-07, commit e612f21)
Shopify Skeleton Theme scaffolded (26 files, 0 offenses).

## Phase 0 Batch A ? COMPLETED (2026-11-07, commit 1b5660c)
Environment verified, ADRs resolved, open questions answered, AGENTS.md updated.

---

## Phase 2 / Batch 2b-1 ? INTEGRATED (2026-11-08)
`assets/core--request.js`: seq-check catch guard fixed; Node 4/4 PASS; theme check 59 files, 0 offenses.

## Phase 2 / Batch 2b ? FUNCTIONALLY_VERIFIED (2026-11-21, owner-verified manual)
Owner ran 7/7 F12 console checks PASS (abort/stale, eviction, TTL, versioned read/write, corrupted-JSON recovery, fallback flag, privacy safe default). See QA-SMOKE.md Batch 2b.

## Phase 2 / Batch 2b-2 ? INTEGRATED (2026-11-08)
`core--request.js` step 2 guard; `core--cache.js` Node 8/8; `core--storage.js` Node 6/6; `core--privacy.js` Node 12/12 (ADR-015). theme check 59 files, 0 offenses.

## Phase 2 / Batch 2b-3 ? DONE (committed in e77a89e, 2026-11-08)
`docs/REQUEST-LIFECYCLE.md`, `docs/STORAGE-STRATEGY.md`, `docs/API-ERROR-HANDLING.md`, `docs/QA-SMOKE.md` Batch 2b console tests.

## Phase 2 / Batch 2c ? CODE_WRITTEN (2026-11-21, commit fdce9d7)
Created `assets/component--dialog.js`, `assets/component--drawer.js`, `assets/component--accordion.js`, `assets/component--tabs.js`; updated `locales/en.default.json` and `snippets/theme-i18n.liquid`. theme check 59 files, 0 offenses.

## Archived from IMPLEMENTATION-STATUS.md (Batch L1-F1)

### Batch 3J (base `5345865`; 202/202 node, theme-check 70/1 warn)
- `3J.1` (`0f65f1e`): `text-direction.liquid` + `<html dir>`, `rtl-direction` 1/1 (owner-verified manual).
- `3J.2` (`f74c5f7`): 12 sections `shopify-section-` -> `section.id-root`, `liquid-ids` 2/2 (owner-verified manual).
- `3J.3` (`79a3220`): `nextOptionIndex` in `core--ui-logic.js`, `ui-logic-3j` 10/10 (owner-verified manual).
- `3J.4` (`1ad49fa`,`08f5bde`,`1776826`): one-step `<ironwood-localization>` + CSS + contract + tests 4/4 (OPEN: selector panel positioning).
- `3J.5` (`ad51e92`): announcement `show_localization`, utility/footer context+placement (OPEN: selector panel positioning).
- `3J.6` (`3b70e36`): `10-phased-roadmap.md:94` lists ECM-012..014 in Phase 5 (owner-verified manual).
- `3J.7` (`6227b29`,`51af4c6`): `mega-child.liquid` (<=3 thumbs + View all) + hairline CSS (owner-verified manual).

### Batch 3K (base `967ab40`; 222/222 node, theme-check 70/1 warn)
- `3K.1` (read-only): header sticky `z-index: 200` beat panel `100`; no ancestor overflow clip; footer/util/announce narrow widths overflow inline-start.
- `3K.2` (no change): `UnusedDocParam` `class` at `localization-form.liquid:9` is already used on line 48; no caller passes `class:`.
- `3K.3` (`b47c037`): `clampPanelOffset` + `choosePlacement` in `core--ui-logic.js`, `ui-logic-3k` 16/16.
- `3K.4` (`229c521`): JS clamp/flip/resize-RAF/pageshow + CSS `translate`/bounds/`data-active-placement` + docs (CODE_WRITTEN).
- `3K.5` (`2dc8643`): `:has(ironwood-localization details[open])` z-index `--z-overlay` (300) on 3 section wrappers, `css-stacking` 4/4 (CODE_WRITTEN).
- **OWNER CHECK (3K):** Panels visible 320-1024 LTR+RTL; announcement above sticky header; footer upward unclipped; keyboard + Back.

### Batch 4A (base `e9592bb`; 252/252 node, theme-check 70/4 warn)
- `4A.0` (read-only): ADR-011 reviewed; Skeleton blob diff completed; commerce tag grep completed.
- `4A.1` (`3e8f8e2`): `assets/core--commerce-logic.js` + `tests/node/commerce-logic.test.mjs` (30/30 node).
- `4A.2` (`19c6d44`): `snippets/price.liquid` (`is_card` From-price, guarded compare-at, unit price, sr labels) + `locales/en.default.json`.
- `4A.3` (`8d1ecf9`): `snippets/product-card.liquid` + `assets/component--product-card.css` + `locales/en.default.json`.
- `4A.4` (docs): `BATCH-4-PLAN.md`, `ARCHITECTURE-DECISIONS.md` (ADR-019), `IMPLEMENTATION-STATUS.md`, `VERIFICATION-LEDGER.md`.

### Batch 4A-R (base `69a7f1c`; 256/256 node, theme-check 70/4 warn)
- `4A-R.1` (`337cd53`): `layout/password.liquid`, `templates/password.json`, `sections/main-password.liquid`, `assets/section--password.css`, locales.
- `4A-R.2` (`3a0653f`): `templates/gift_card.liquid`, `assets/section--gift-card.css`, locales.
- `4A-R.3` (`cc248db`): deleted unused `snippets/image.liquid`.
- `4A-R.4` (`4a860f2`): `tests/node/template-contract.test.mjs` (4/4 node).

### Batch 4B-1 (base `20321c0`; cart logic + cart page)
- `4B1.1` (`74d11e8`): `lineQuantity`, `reconcileCartSnapshot`, `coalesceQtyOps` in `core--commerce-logic.js` + `cart-logic.test.mjs` (19/19 node).
- `4B1.2` (`c32ba88`): `assets/core--cart.js` + `core-cart.test.mjs` (8/8 node).
- `4B1.3` (`c66454f`): `snippets/cart-line.liquid`, `snippets/cart-summary.liquid`, `sections/main-cart.liquid`, `assets/section--main-cart.css`, `assets/component--cart-items.js`, `layout/theme.liquid`, `config/settings_schema.json`, locales.
- `4B1.4` (docs): `BATCH-4-PLAN.md`, `WEB-COMPONENTS.md`, `component-contract.md`, `IMPLEMENTATION-STATUS.md`, `VERIFICATION-LEDGER.md`.

## Archived from IMPLEMENTATION-STATUS.md (Batch L1-F2)

### Batch L1 (base `4506fb4`; CODE_WRITTEN)
- `L1-A1` (`c6de8c1`): `dev--harness.js` bare `@ironwood/*` imports + H6 edge; `module-graph` debt 0.
- `L1-A2` (`efe84a2`,`146ee9a`): `core--request.js` status/data + FormData; `core--cart.js` 1 GET reconcile; `cart-items` redraw.
- `L1-A3` (`29d6fc8`): `tests/node/css-tokens.test.mjs` (0 missing bare `--color-*`).
- `L1-B1..B5` (`a15bd94`,`8281362`,`ad6f514`,`161d031`,`c10cf81`): cart drawer, product form, header badge/`<shopify-account>`, footer Follow on Shop, docs.
- `L1-C1..C5` (`ec2eaba`,`b40d563`,`867461e`,`15fbf28`,`5b22d83`): PDP logic, `main-product` blocks, variant picker, product gallery, gift-card recipient.


## Batch L1-F1 (archived from IMPLEMENTATION-STATUS.md)
- `L1-F1.1` (`c7a7162`): `buyState` in `core--commerce-logic.js`; variant-picker pending/error/restore + `data-label-error`; product-form blocks pending/empty-id before drawer check and guards `finally`; `variant_error` locale.
- `L1-F1.2` (`941f123`): `addOutcome` in `core--commerce-logic.js`; `core--cart.js` drops `res.error` fallback and `lastCart` baseline for `executeAdd`; product-form handles `unknown` with `data-label-unconfirmed`; `add_unconfirmed` locale.
- `L1-F1.3` (`8b92499`): variant-picker uses `form.getAttribute('id')`, clamps qty with `clampCartQty`, dispatches `change`; test bans `form.id` in `component--*.js`.
- `L1-F1.4` (`1494c1d`): `quantityEvents` in `core--ui-logic.js`; quantity-selector skips synthetic `input`/`change` on native changes while keeping `QUANTITY_CHANGED`.

## Batch L1-F2 (archived from IMPLEMENTATION-STATUS.md)
- `L1-F2.1` (`8b4ee32`): `activeSlideIndex` in `core--commerce-logic.js`; gallery uses viewport `scrollBy`, init `'auto'` jump, `IntersectionObserver` (0.6 threshold, disconnected on unmount); no `scrollIntoView`.
- `L1-F2.2` (`557f1ed`): `module-graph.test.mjs` bans relative import/export-from/dynamic import in `core--*`/`component--*`/`theme.js`; `@ironwood/component--drawer` added to importmap and used by `component--cart-drawer.js`.
- `L1-F2.3` (`2667f44`): gift-card recipient renders visible/enabled with `if_present` control and hidden/disabled toggle + disabled offset; JS reveals toggle, disables control, enables offset, syncs fields; `main-product` omits `payment_button` when active.
- `L1-F2.4` (`8ebc2a9`): `core-request.test.mjs` tiny-timeout test holds ref'd `setInterval` cleared in `finally` (10/10 runs, cancelled=0).
