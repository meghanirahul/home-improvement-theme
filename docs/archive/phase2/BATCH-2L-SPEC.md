# BATCH-2L-SPEC

Spec for Phase 2 Batch 2l following gate attempt 7 = FAIL (L1 only; cause = classifier attribution rule).

---

## Context (Gate Attempt 7)

Owner run at clean pushed tree `f2f7852`, store `demo-zzhohmdk`, dev theme id `192323944647`, `getGroups` present:
- Harness: 20 PASS / 1 FAIL (L1) / 1 SKIP (H14).
  - PASS: H0-H13, H15-H19, H18e (`addedOk:true(origin:theme) removedOk:true unmatchedOk:true`).
  - H6: LTR `left=1305 vw=1745`, RTL `right=441`.
  - H10 detail still prints `type:?` (known defect 12a, deferred to Phase 3).
- L1 FAIL: `theme-origin:+13 | unknown:+0 | foreign (informational, not counted): visibilitychange|demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763(95)`.
  - Rerun (cold): `+13`, foreign(98). Rerun (warm): `+2`, foreign(93).
- D1 PASS owner-verified (manual), full probe text 10:09:57-10:10:05: `total:6`; `block-3` select -> `acc-0` open, deselect -> closed; `tab-3` select -> `tabs-h aria-selected=2` post-RAF; both deselect lines present.
- Owner diagnostic (whole-run diff):
  - Run 1 (COLD): TOTALS `theme:+221 unknown:+0 foreign:+572 unmatchedRemovals=0`.
  - Run 2 (WARM): TOTALS `theme:+216 unknown:+0 foreign:+916 unmatchedRemovals=0` (foreign grew more in run 2, so it scales with events, not one-time init).
  - First owner diagnostic snippet (BEFORE/AFTER) was invalid (filter matched `dev--instrument.js` on every stack; first 25 groups only).
- Parsed (by script) printed groups: 30 of ~60 per run (124 of 221 in COLD; 124 of 216 in WARM):
  - ALL printed groups: key `document|visibilitychange`; registering TOP frame = `/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763` (same call site every time, via `new Promise` / `Br` / `i`); ZERO groups with an owned top frame.
  - Owned frames appear only lower in the stack as callers: `IronwoodDialog._finishClose` (30+14), `IronwoodDialog.open` (26), `IronwoodDrawer.open`/`_finishClose`, harness row functions `_h1_dialogFocusReturn`, `_h2_nestedScrollLock`, `_h3_removeOpenDialog`.
  - Frames `event-observer-collector.js` and `exit-interstitial.js` sit between theme code and `wpm`; their origin is UNKNOWN (browser extensions possible; `tag_assistant_api_bin.js` seen in console).
  - Unseen: 30 of ~60 groups per run were cut by the owner snippet's cap; a real theme-registered listener in the unseen part is NOT ruled out.
- Ruled out by file read (Shopify theme files, dev theme): no `visibilitychange` or `visibilityState` in `assets`, `layout`, `sections`, `snippets`, `templates`, `config`.
- Classification: `INSTRUMENT-SCOPE`. The 2k rule "ANY owned frame -> theme" mislabels foreign-registered listeners whose causal chain passes through theme code. The registering frame must decide, with a fail-closed wrapper guard. This corrects the measurement scope; it is not a waiver: theme-registered or unattributable growth still fails L1.

---

## 2l.1 Evidence Doc (gate-attempt-7.md)

Create `docs/archive/phase2/gate-attempt-7.md` (ASCII; PASS/FAIL words, no symbols): SPEC evidence, observed-vs-expected, classification with unseen-groups limit and unknown-origin note, STEP 1 findings, invalid-snippet note. Commit alone.

---

## 2l.2 Pure Logic + Node Tests

`assets/dev--listener-logic.js` + `tests/node/dev-listener-logic.test.mjs`, ONE commit (no imports, no DOM):
- `parseFrame(line)`: add field `fn` (function name string, or `null` when none). Chrome `at fn (URL:L:C)` -> `fn`; `at URL:L:C` -> `null`; Firefox `fn@URL:L:C` -> `fn`. Native/anonymous-location frames such as `at new Promise (<anonymous>)` still return `null`. Existing fields unchanged.
- `classifyStack(stackString)` -> `{origin, top, viaTheme, caller}`:
  1. `frames` = parsed frames, minus `dev--instrument.js` frames.
  2. None left, empty, or non-string -> `{origin:'unknown', top:null, viaTheme:false, caller:null}`.
  3. Drop leading frames whose `fn` matches `/(^|\.)addEventListener$/` and whose `file` is not owned (foreign wrapper). None left -> `unknown`.
  4. `registrar` = first remaining frame. If owned (`OWNED_RE`) -> `origin: 'theme'`.
  5. Else if a second remaining frame exists and is owned -> `origin: 'theme'` (fail-closed wrapper guard).
  6. Else `origin: 'foreign'`.
  `top` = `registrar` (url without query, plus line, col). `viaTheme` = (`origin === 'foreign'`) and some remaining frame is owned. `caller` = for `foreign` + `viaTheme` the first owned frame `{file, line, col, fn}`, else `null`.
- Keep all existing tests (total >= 13, update expectations with explicit rule 5 / rule 6 comments where changed) + add >= 8 new cases.

---

## 2l.3 Harness L1 Update

`assets/dev--harness.js`, L1 row only, ONE commit:
- Per group with `delta > 0`: `r = classifyStack(group.stack)`. Sum `theme`, `unknown`, `foreignViaTheme` (`foreign` and `viaTheme`), `foreignOther`. `'overflow'` and `unmatchedRemovals` deltas count as `unknown`.
- Pass condition unchanged: `theme + unknown == 0`. `getGroups` missing -> FAIL `"instrument lacks getGroups"`.
- Detail always: `theme-origin:+N | unknown:+K | foreign-via-theme:+V | foreign-other:+F (informational, not counted)`, then `foreign top-3: type|host/path:line:col(count)`, then `via-theme callers top-3: file:line:col fn(count)`, URLs without query. When `N > 0` or `K > 0`, append `theme/unknown groups top-3: key +delta | first 6 frames per group` with query strings stripped.
- Cycle logic and all other rows unchanged.

---

## 2l.4 Docs Update

`str_replace` only, ASCII, ONE commit:
- `docs/qa-evidence/VERIFICATION-LEDGER.md`
- Phase 10 checklist file (`M-WpmGrowth` informational line)
- `docs/IMPLEMENTATION-STATUS.md` (<=8 lines)
