# Gate Attempt 9 Evidence

**Date:** 2026-12-20
**HEAD at run:** 4faf76e (clean tree; A1 already committed as `4faf76e`)
**Store:** `theme-dev-frptbhox` (dev or GitHub-synced theme not stated), vw 1920
**Verdict:** PASS (22/22 checks PASS, 1 accepted SKIP)

---

## Observed vs Expected

- **Expected:** All `IronwoodHarness.run()` rows PASS except `H14` SKIP (privacy API absent in dev).
- **Observed:** Harness text: `"PHASE 2 HARNESS: ALL 22 CHECKS PASS (1 SKIP)"`.
  - PASS: `H0`-`H13`, `H15`-`H19`, `H18e`, `H18f`, `L1`.
  - SKIP: `H14` (privacy API absent in dev; mocked states covered by `tests/node/core-privacy.test.mjs`; accepted).
  - `H6`: PASS (LTR `left=1479 vw=1920`, need >=959; RTL `right=441`, need <=961).
  - `H10`: PASS (detail still prints `type:?`; known defect 12a, deferred until next unavoidable `dev--harness.js` edit).
  - `H18e`: PASS (`addedOk:true(origin:theme) removedOk:true unmatchedOk:true`).
  - `H18f`: PASS (`d1.theme.net:2 d2.theme.net:0 unmatched:0->0`).
  - `H19`: PASS (`accOpened:true accLoad:true sibClosed:true desel:true tabActivated:true h19c:true`).
  - `L1`: PASS:
    `"theme-origin:+0 (live 28->27) | unknown:+0 (live 1->1) | foreign-via-theme:+0 | foreign-other:+0 (informational, not counted) | foreign top-3: none | via-theme callers top-3: none"`
- **D1 (real-editor probe):** Carried from gate 7 at `f2f7852` (owner-verified (manual); full probe text in `docs/archive/phase2/gate-attempt-7.md`). Valid while D1 row files are unchanged (`git diff --name-only f2f7852..HEAD -- assets/dev--instrument.js assets/component--accordion.js assets/component--tabs.js sections/dev-harness.liquid` is empty).

---

## Notes

- **Stale-CDN root cause (preceding import error):** The CDN served a stale ES module (`t/4/assets/dev--listener-logic.js` = 2l.2 version, without `diffByOrigin`) because relative ES imports carry no theme `?v`. Fixed by adding cache-bust token `?v=2m` on line 40 of `assets/dev--harness.js` (`4faf76e`).
- **L1 live counts:** `28->27` is a decrease, not growth; `unknown` remained `1->1` (`+0`).
- **Demo-store `wpm` path:** Not re-run with the new L1; covered by unit tests (a) and (b) in `tests/node/dev-listener-logic.test.mjs`.
- **Theme check (A2 audit):** `shopify theme check` reports 62 files, 4 `[warning]: UnusedDocParam` in `snippets/responsive-image.liquid` (`widths`, `fit`, `class`, `alt`), 0 errors. Those 4 doc lines were NOT removed because all 4 params are actively used in the snippet body (`fit` line 28, `class` line 53, `alt` lines 57-65, `widths` line 84); only the 3 `sections/dev-harness.liquid` callers omit them.
- **Node baseline:** `node --test "tests/node/*.test.mjs"` = 138/138 PASS (42 suites, 0 fail).
- **`compare()`:** Not a gate item.
