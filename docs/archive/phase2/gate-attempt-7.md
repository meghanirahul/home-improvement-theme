# Gate Attempt 7 Evidence

**Date:** 2026-12-18
**HEAD at run:** f2f7852 (clean pushed tree)
**Store:** demo-zzhohmdk (dev theme id 192323944647, getGroups present)
**Verdict:** FAIL (L1 only)

---

## Observed vs Expected

- **Expected:** All `IronwoodHarness.run()` rows PASS except `H14` SKIP (privacy API absent in dev); `compare()` PASS; `D1` PASS.
- **Observed:** 20 PASS / 1 FAIL (L1) / 1 SKIP (H14).
  - PASS: `H0`-`H13`, `H15`-`H19`, `H18e` (`addedOk:true(origin:theme) removedOk:true unmatchedOk:true`).
  - `H6`: PASS (LTR `left=1305 vw=1745`, RTL `right=441`).
  - `H10`: PASS (detail still prints `type:?`; known defect 12a, deferred to Phase 3).
  - `L1`: FAIL:
    `"theme-origin:+13 | unknown:+0 | foreign (informational, not counted): visibilitychange|demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763(95)"`
    Cold rerun: `+13`, `foreign(98)`. Warm rerun: `+2`, `foreign(93)`.
  - `D1` (real-editor probe): PASS owner-verified (manual), full probe text `10:09:57-10:10:05`: `total:6`; `block-3` select -> `acc-0` open, deselect -> closed; `tab-3` select -> `tabs-h aria-selected=2` post-RAF; both deselect lines present.

---

## Whole-Run Diagnostic & Invalid-Snippet Note

- **First owner diagnostic snippet (BEFORE/AFTER):** INVALID -- its filter matched `dev--instrument.js` on every stack and printed the first 25 groups only.
- **Second owner diagnostic (whole-run diff):**
  - Run 1 (COLD): TOTALS `theme:+221 unknown:+0 foreign:+572 unmatchedRemovals=0`.
  - Run 2 (WARM): TOTALS `theme:+216 unknown:+0 foreign:+916 unmatchedRemovals=0`. Foreign grew more in run 2, so it scales with events, not one-time init.
- **Parsed printed groups (30 of ~60 per run; 124 of 221 in COLD, 124 of 216 in WARM):**
  - ALL printed groups: key `document|visibilitychange`; registering TOP frame = `/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763` (same call site every time, via `new Promise` / `Br` / `i`); ZERO groups with an owned top frame.
  - Owned frames appear only lower in the stack as callers: `IronwoodDialog._finishClose` (30+14), `IronwoodDialog.open` (26), `IronwoodDrawer.open`/`_finishClose`, and harness row functions `_h1_dialogFocusReturn`, `_h2_nestedScrollLock`, `_h3_removeOpenDialog`.
- **Unknown-origin intermediate frames:** Frames `event-observer-collector.js` and `exit-interstitial.js` sit between theme code and `wpm`; their origin is UNKNOWN (browser extensions possible; `tag_assistant_api_bin.js` seen in console).
- **Unseen-groups limit:** 30 of ~60 groups per run were cut by the owner snippet's cap; a real theme-registered listener in the unseen part is NOT ruled out. L1 must print theme-registrar groups so the next run exposes any unseen theme registrars.
- **Source check (dev theme Shopify files):** No `'visibilitychange'` or `'visibilityState'` exists in `assets`, `layout`, `sections`, `snippets`, `templates`, or `config`.

---

## Classification

- **Verdict:** `INSTRUMENT-SCOPE`.
- **Cause:** The 2k rule ("ANY owned frame in stack -> `theme`") mislabels foreign-registered listeners whose causal chain passes through theme code (such as `IronwoodDialog.open` triggering DOM/history/focus activity observed by `wpm`).
- **Fix scope:** The registering frame must decide, with a fail-closed wrapper guard (drop leading foreign `addEventListener` wrapper frames, check first remaining frame, fail closed to `theme` if second remaining frame is owned). This corrects measurement scope and is NOT a waiver: theme-registered or unattributable growth still fails L1.

---

## STEP 1 Read-Only Findings

### 1a) `assets/dev--listener-logic.js`
- `parseFrame(line)`: lines `20-56` (returns `{ url, file, line, col }` or `null`, no `fn` field yet).
- `classifyStack(stackString)`: lines `62-85` (drops `dev--instrument.js`, checks `remaining.some((frame) => OWNED_RE.test(frame.file))`, returns `{ origin, top }`).

### 1b) `tests/node/dev-listener-logic.test.mjs`
- Test names (13 total):
  1. `:11` `Chrome theme-only stack classifies as theme` (`deepStrictEqual` `res.top` `:19-24`)
  2. `:27` `foreign-only stack classifies as foreign` (`deepStrictEqual` `res.top` `:35-40`)
  3. `:43` `foreign frame on top with theme frame below classifies as theme` (asserts `res.origin === 'theme'`, `res.top.file === 'wrapper.js'`)
  4. `:55` `only dev--instrument.js frames classifies as unknown with top null` (`deepStrictEqual` `classifyStack(stack)` `:61`)
  5. `:64` `empty string classifies as unknown with top null` (`deepStrictEqual` `:65`, `:66`)
  6. `:69` `non-string input classifies as unknown with top null` (`deepStrictEqual` `:70-73`)
  7. `:76` `query string and hash are stripped from url and file` (`deepStrictEqual` `frame` `:80-85`)
  8. `:88` `Firefox stack format fn@URL:L:C is parsed and classified` (`deepStrictEqual` `res.top` `:95-100`)
  9. `:103` `anonymous Chrome frame without parens (at URL:L:C) is parsed` (`deepStrictEqual` `res.top` `:110-115`)
  10. `:118` `OWNED_RE matches theme.js and theme-i18n.js, rejects mytheme.js and theme.js.map`
  11. `:125` `OWNED_RE matches core--ui-logic.js`
  12. `:131` `OWNED_RE matches dev--harness.js`
  13. `:137` `parseFrame returns null for invalid lines and non-strings`

### 1c) `assets/dev--harness.js`
- `_h18e_classifierSelfTest` (H18e row): lines `982-1011`.
- `_l1_leakSimulation` origin classification, summing, and detail formatting: lines `1202-1235`.

### 1d) `docs/qa-evidence/VERIFICATION-LEDGER.md` D1 row
- Line `64`: `D1` lists source files `assets/dev--instrument.js`, `assets/component--accordion.js`, `assets/component--tabs.js`, `sections/dev-harness.liquid`.

### 1e) Phase 10 checklist search (`M-Zoom`)
- `Select-String -Path docs/*.md,docs/**/*.md -Pattern 'M-Zoom'` matched `docs/archive/phase2/BATCH-2H-SPEC.md:78` and `docs/qa-evidence/VERIFICATION-LEDGER.md:80`. The Phase 10 deferred checklist rows (`M-ReducedMotion`, `M-Zoom`) live in `docs/qa-evidence/VERIFICATION-LEDGER.md`.
