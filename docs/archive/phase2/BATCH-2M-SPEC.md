# BATCH 2M SPEC -- Gate Attempt 8 FAIL (L1 Measurement Unit)

**Baseline HEAD:** `a5d6fa8` (clean pushed tree; `pre-2k-ide-format-wip` stash only on original clone, empty on fresh clone).
**Node test baseline:** 130/130 PASS (contract-attrs 3, cache 12, privacy 15, request 9, storage 12, ui-logic-2d 32, ui-logic-2i 5, ui-logic 21, dev-listener-logic 21).

---

## Evidence (owner, clean tree `a5d6fa8` pushed)

- **Run A:** store `demo-zzhohmdk`, theme id `192323944647`, clone `C:\shopify theme\home-improvement-theme`, vw `1745`.
  - Harness: 20 PASS / 1 FAIL (`L1`) / 1 SKIP (`H14`).
  - PASS: `H0`-`H13`, `H15`-`H19`, `H18e`.
  - `H6`: LTR `left=1305 vw=1745`, RTL `right=441`.
  - `H10`: detail still `type:?` (defect 12a, deferred to Phase 3).
  - `L1` FAIL detail: `theme-origin:+13 | unknown:+0 | foreign-via-theme:+0 | foreign-other:+97 (informational) | foreign top-3: visibilitychange|demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763(97) | via-theme callers top-3: none | theme/unknown groups top-3:`
    1) `document|click +4`: `IronwoodDialog.on (core--base-element.js:1:575) <- _bindDelegatedTrigger (component--dialog.js:1:1262) <- init (component--dialog.js:1:1061) <- connectedCallback (core--base-element.js:1:166) <- _l1_leakSimulation (dev--harness.js:7:1646)`
    2) `document|click +3`: `IronwoodDrawer.on <- _bindDelegatedTrigger <- IronwoodDrawer.init (component--dialog.js) <- IronwoodDrawer.init (component--drawer.js:1:209) <- connectedCallback <- _l1_leakSimulation`
    3) `document|shopify:block:select +2`: `IronwoodAccordion.on <- init (component--accordion.js:1:547) <- connectedCallback <- _l1_leakSimulation`
- **Run B:** store `theme-dev-frptbhox` (asset path `t/4`), clone `R:\home-improvement-theme`, vw `1920`, same code `a5d6fa8` (`git log a5d6fa8..HEAD` empty).
  - Harness: 20 PASS / 1 FAIL (`L1`) / 1 SKIP (`H14`).
  - `H6`: LTR `left=1479 vw=1920` (need >=959), RTL `right=441` (need <=961).
  - `L1`: `theme-origin:+13 | unknown:+0 | foreign-via-theme:+0 | foreign-other:+0`, foreign top-3 `none`, via-theme callers `none`; same three theme groups (`+4`, `+3`, `+2`). No wpm listeners on this store.
- **Gate 6 L1** (pre-2k, per-key counting) listed only `document|visibilitychange`; no `click` or `shopify:block:select` growth. Gate 5 L1 PASS was on `theme-dev-frptbhox` with the old per-key L1.

## Finding & Spec Defects

- **Finding:** `+13` is identical on two stores, so it is deterministic and store-independent. wpm foreign listeners (`+97`) exist only on `demo-zzhohmdk`.
- **Root cause (confirmed by STEP 1):** L1 re-renders `#harness-components` 3 times. After the final cycle the new elements are connected and legitimately hold their document-level listeners. Their stacks contain `_l1_leakSimulation`, so they form stack groups absent from the BEFORE snapshot (positive delta), while the page-load groups they replaced go negative and the 2k.4 code discards them (`if (delta <= 0) continue`). Expected live document listeners = `4 dialogs x 1 (click) + 3 drawers x 1 (inherited dialog init) + 2 accordions x 2 (select, deselect) + 2 tabs x 1 (select) = 13`.
- **Spec defects (prompt author):**
  1. 2k rule "any owned frame -> theme" (fixed in 2l).
  2. 2k.4 per-stack-group positive-only delta (this batch).
- **Classification:** `HARNESS-BUG` (measurement unit). Fix = net per event key per origin bucket, vacuity guard, positive control. Not a waiver: real growth on any key still fails L1.

---

## Items (one commit per item)

- **2m.0:** Create `docs/archive/phase2/BATCH-2M-SPEC.md` and commit alone.
- **2m.1:** Create `docs/archive/phase2/gate-attempt-8.md` with both runs, full L1 detail, observed-vs-expected, FINDING, SPEC DEFECTS, STEP 1 findings and arithmetic, classification. Commit alone.
- **2m.2:** Pure logic first: add `diffByOrigin(beforeGroups, afterGroups)` to `assets/dev--listener-logic.js` and >= 8 tests in `tests/node/dev-listener-logic.test.mjs`. One commit.
- **2m.3:** Update `assets/dev--harness.js` import + L1 row to use `diffByOrigin` with vacuity guard and growing-keys top-3 output. One commit.
- **2m.4:** Add `H18f` positive-control row in `assets/dev--harness.js` after `H18e` verifying `diffByOrigin` detects +2 growth and returns to 0 after removal. One commit.
- **2m.5:** Update `docs/qa-evidence/VERIFICATION-LEDGER.md` and `docs/IMPLEMENTATION-STATUS.md`. One commit.
