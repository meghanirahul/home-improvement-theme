# Gate Attempt 8 Evidence

**Date:** 2026-12-19
**HEAD at run:** a5d6fa8 (clean pushed tree)
**Verdict:** FAIL (L1 only, both stores)

---

## Observed vs Expected

- **Expected:** All `IronwoodHarness.run()` rows PASS except `H14` SKIP (privacy API absent in dev).
- **Observed:** 20 PASS / 1 FAIL (L1) / 1 SKIP (H14) on both Run A and Run B.

### Run A
- **Store:** `demo-zzhohmdk`, theme id `192323944647`, clone `C:\shopify theme\home-improvement-theme`, vw `1745`.
- **Summary:** 20 PASS / 1 FAIL (L1) / 1 SKIP (H14).
- **PASS:** `H0`-`H13`, `H15`-`H19`, `H18e`.
- **H6:** PASS (LTR `left=1305 vw=1745`, RTL `right=441`).
- **H10:** PASS (detail still `type:?`; defect 12a, deferred to Phase 3).
- **L1 FAIL detail (verbatim):**
  ```
  theme-origin:+13 | unknown:+0 | foreign-via-theme:+0 | foreign-other:+97 (informational) | foreign top-3: visibilitychange|demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763(97) | via-theme callers top-3: none | theme/unknown groups top-3:
  1) document|click +4: IronwoodDialog.on (core--base-element.js:1:575) <- _bindDelegatedTrigger (component--dialog.js:1:1262) <- init (component--dialog.js:1:1061) <- connectedCallback (core--base-element.js:1:166) <- _l1_leakSimulation (dev--harness.js:7:1646)
  2) document|click +3: IronwoodDrawer.on <- _bindDelegatedTrigger <- IronwoodDrawer.init (component--dialog.js) <- IronwoodDrawer.init (component--drawer.js:1:209) <- connectedCallback <- _l1_leakSimulation
  3) document|shopify:block:select +2: IronwoodAccordion.on <- init (component--accordion.js:1:547) <- connectedCallback <- _l1_leakSimulation
  ```

### Run B
- **Store:** `theme-dev-frptbhox` (asset path `t/4`), clone `R:\home-improvement-theme`, vw `1920`, same code `a5d6fa8` (`git log a5d6fa8..HEAD` empty).
- **Summary:** 20 PASS / 1 FAIL (L1) / 1 SKIP (H14).
- **H6:** PASS (LTR `left=1479 vw=1920`, need >=959; RTL `right=441`, need <=961).
- **L1 FAIL detail:**
  ```
  theme-origin:+13 | unknown:+0 | foreign-via-theme:+0 | foreign-other:+0 | foreign top-3: none | via-theme callers top-3: none
  ```
  Same three theme groups (`+4`, `+3`, `+2`). No wpm listeners on this store.

### Prior Gate Comparison
- Gate 6 L1 (pre-2k, per-key counting) listed only `document|visibilitychange`; no `click` or `shopify:block:select` growth.
- Gate 5 L1 PASS was on `theme-dev-frptbhox` with the old per-key L1.

---

## Finding

`+13` is identical on two stores, so it is deterministic and store-independent. wpm foreign listeners (`+97`) exist only on `demo-zzhohmdk`.

## Spec Defects (prompt author, not the agent)

1. 2k rule "any owned frame -> theme" (fixed in Batch 2l).
2. 2k.4 per-stack-group positive-only delta (fixed in Batch 2m).

---

## STEP 1 Read-Only Findings

### 1a) `#harness-components` contents (`sections/dev-harness.liquid` lines 43-307)

| Tag | Count | Opening-tag lines |
|-----|-------|-------------------|
| `ironwood-dialog` | 4 | 52 (`#dialog-basic`), 62 (`#dialog-nested-outer`), 68 (`#dialog-nested-inner`), 80 (`#dialog-nodismiss`) |
| `ironwood-drawer` | 3 | 104 (`#drawer-start`), 114 (`#drawer-end`), 124 (`#drawer-bottom`) |
| `ironwood-accordion` | 2 | 146 (`data-single-open`), 159 |
| `ironwood-tabs` | 2 | 188 (`#tabs-h`), 208 (`#tabs-v`) |
| `quantity-selector` | 2 | 238 (`#qty-1`), 244 (`#qty-2`) |
| `loading-indicator` | 1 | 270 (`#demo-spinner`) |
| `ironwood-toast-region` | 0 | (line 254 uses `<toast-region id="main-toast-region">`, 0 document listeners) |
| `responsive-media` | 0 | (lines 289, 298, 300 use `{% render 'responsive-image' %}`) |

### 1b) `this.on(document` sites in `assets/component--*.js`

- `assets/component--accordion.js:64`: `this.on(document, 'shopify:block:select', (e) => {`
- `assets/component--accordion.js:71`: `this.on(document, 'shopify:block:deselect', (e) => {`
- `assets/component--dialog.js:101`: `this.on(document, 'click', (e) => {`
- `assets/component--tabs.js:173`: `this.on(document, 'shopify:block:select', (e) => {`

Per-element document registrations in `init()`:
- `ironwood-dialog`: 1 (`click`)
- `ironwood-drawer`: 1 (`click`) -- `IronwoodDrawer` extends `IronwoodDialog` (`assets/component--drawer.js:35-37`) and calls `super.init()`, inheriting the `click` registration from `component--dialog.js:101`.
- `ironwood-accordion`: 2 (`shopify:block:select`, `shopify:block:deselect`)
- `ironwood-tabs`: 1 (`shopify:block:select`)
- All other elements in `#harness-components`: 0

### 1c) Expected live document listeners arithmetic

```
4 * 1 (ironwood-dialog: click)
+ 3 * 1 (ironwood-drawer: click, inherited)
+ 2 * 2 (ironwood-accordion: shopify:block:select, shopify:block:deselect)
+ 2 * 1 (ironwood-tabs: shopify:block:select)
= 4 + 3 + 4 + 2
= 13
```

Expected = **13**. Observed = **+13** on both Run A and Run B. Exact match.

### 1d) Component unchanged proof since gate 6 (`d462a57`)

Command: `git diff --name-only d462a57..HEAD -- assets/component--dialog.js assets/component--drawer.js assets/component--accordion.js assets/component--tabs.js assets/core--base-element.js`
Output: empty (0 files changed).

### 1e) L1 delta logic confirmation (`assets/dev--harness.js` lines 1131-1284)

- Lines 1153-1157 build `beforeMap` keyed by `` `${g.key}\0${g.stack}` ``.
- Lines 1206-1210 compute `delta = (g.count ?? 0) - prevCount` per stack group and discard non-positive deltas via `if (delta <= 0) continue;`.
- After 3 innerHTML swaps, the new connected elements legitimately hold their 13 document-level listeners under stacks containing `_l1_leakSimulation`. Because those stack keys were absent from `beforeMap`, they report `+13`, while the replaced page-load stack groups drop to negative deltas and are silently discarded.

---

## Classification

- **Verdict:** `HARNESS-BUG` (measurement unit).
- **Root cause:** Per-stack-group positive-only delta (Batch 2k.4) double-counts legitimate replacements whenever the call stack changes between initial load and `_l1_leakSimulation`.
- **Fix:** Replace with net per event key per origin bucket (`diffByOrigin`), add a vacuity guard (`liveBefore > 0 && liveAfter > 0`), and add positive control `H18f`. This is NOT a waiver: real growth on any event key still fails L1.
