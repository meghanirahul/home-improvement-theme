# BATCH-2K-SPEC

Spec for Phase 2 Batch 2k following gate attempt 6 run 2 = FAIL (L1 only).

---

## Context (Gate Attempt 6 Run 2)

Owner run at HEAD d462a57 on store demo-zzhohmdk (note: gate 5 L1 PASS was on store theme-dev-frptbhox):
- Harness: 19 PASS / 1 FAIL (L1) / 1 SKIP (H14).
  - PASS: H0-H13, H15-H19 (`H19 accOpened:true accLoad:true sibClosed:true desel:true tabActivated:true h19c:true`).
  - H6: LTR `left=1479 vw=1920`, RTL `right=441`.
  - H10 detail still prints `type:?` (known defect 12a, deferred to Phase 3).
- L1 FAIL: `Leaks after 3 cycles (APPROXIMATE): document|visibilitychange:+99 [b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763(99)]`.
  Earlier run of the same test: `+51` (`docs/archive/phase2/gate-attempt-6.md`).
  2j.1: zero `visibilitychange` matches in `assets/*.js`.
- Real-editor probe (owner, full text, designMode):
  - `mode:designMode | [data-shopify-editor-block] total:6 (details:3, div:3)`
  - `[07:09:35.338] shopify:block:select | target:details [data-shopify-editor-block={"id":"template--29055720063175__harness__block-2","domId":"block-2","type":"item"}] | detail:{"sectionId":"template--29055720063175__harness","blockId":"block-2","load":false}`
  - `[07:09:35.356] post-RAF (2 RAF, after shopify:block:select) | open-accordion=acc-0:[template--29055720063175__harness__block-2]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=0; tabs-v:aria-selected=0`
  - `[07:09:38.495] shopify:block:deselect | target:details [... block-2 ...] | detail:{"sectionId":"template--29055720063175__harness","blockId":"block-2"}`
  - `[07:09:38.496] shopify:block:select | target:div#tabs-h-panel-tab-2.tabs__panel [data-shopify-editor-block={"id":"template--29055720063175__harness__tab-2","domId":"tab-2","type":"tab"}] | detail:{"sectionId":"template--29055720063175__harness","blockId":"tab-2","load":false}`
  - `[07:09:38.525] post-RAF (after shopify:block:deselect) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0`
  - `[07:09:38.526] post-RAF (after shopify:block:select) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0`
  - `[07:09:48.834] shopify:block:deselect | target:div#tabs-h-panel-tab-2.tabs__panel | detail:{"sectionId":"template--29055720063175__harness","blockId":"tab-2"}`
  - `[07:09:48.857] post-RAF (after shopify:block:deselect) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0`
- Owner-observed: tab blocks listed in sidebar; tab blocks 1, 2, 3 each activate their panel; accordion items open.
- Classification: L1 = ENV-suspect (platform script), NOT proven.
  - For: single non-theme file, no theme file registers `visibilitychange`, count varies (+51/+99), store changed since the last L1 PASS.
  - Against: not yet attributed to a URL.
  - Counter-risk: a platform script wrapping `addEventListener` after the instrument could hide a theme caller behind its wrapper frame, so classification must inspect ALL frames and fail closed.
- GOAL: L1 counts theme-owned (and unattributable) listeners only; foreign sources are REPORTED, never hidden; classifier cannot pass vacuously. This is a measurement-scope correction, not a waiver. If theme-origin delta > 0 after 2k, L1 is a real COMPONENT-BUG and gets its own batch.

---

## STEP 1 Read-Only Audit

a) View `docs/archive/phase2/BATCH-2J-SPEC.md` items 1-8 (DONE/TODO/SUPERSEDED).
b) Inspect `assets/dev--instrument.js` (wrapping, frame selection, registry, `Error.stackTraceLimit`, export API to `dev--harness.js`).
c) Inspect `assets/dev--harness.js` (L1 row and H18a-d).
d) Check script loading mode (`classic` vs `ES module`) and import capability for `dev--instrument.js` and `dev--harness.js`. If classic scripts: complete 2k.1 only, then STOP and report.
e) `Select-String -Path assets/*.js -Pattern 'visibilitychange','visibility'`.

---

## 2k.1 Evidence Doc (gate-attempt-6-run2.md)

Create `docs/archive/phase2/gate-attempt-6-run2.md` (ASCII; PASS/FAIL words, no symbols). Commit alone.
- SPEC evidence, observed-vs-expected (expected: all rows PASS except H14 SKIP; observed: L1 FAIL), classification with for/against, STEP 1 findings, store-change note.

---

2k.2-2k.5 follow Option B (instrument is a classic script).

## 2k.2 Pure Logic + Node Tests

- New `assets/dev--listener-logic.js` (ES module, no DOM, no imports, dev-only):
  - `OWNED_RE = /^(core--|component--|dev--)[\w.-]*\.js$|^theme(-i18n)?\.js$/` matched against basename (strip `?query` and `#hash`).
  - `parseFrame(line)` -> `{url, file, line, col}` or `null` (Chrome `at fn (URL:L:C)`, `at URL:L:C`, Firefox `fn@URL:L:C`).
  - `classifyStack(stackString)` -> `{origin, top}` (drop `dev--instrument.js`; empty/non-string/none-left -> `unknown`/null; any remaining matching `OWNED_RE` -> `theme`, else `foreign`; `top` = first remaining frame without query).
- New `tests/node/dev-listener-logic.test.mjs` (>=10 cases). Commit helper + test as ONE item.

---

## 2k.3 Instrument Update (Option B)

`assets/dev--instrument.js` only:
- At each listener registration capture the raw stack with `Error.stackTraceLimit` temporarily raised to 30 (restore in `finally`).
- Group registrations by the full stack string (cap the string at 4000 chars); keep at most 200 distinct groups, later ones go to one `'overflow'` group. Each registration entry remembers its group; removal and `AbortSignal` abort decrement THAT group.
- Manual `removeEventListener` must locate its registration (`target + type + listener + normalized capture`). If none found, increment `unmatchedRemovals` (exposed), never guess a group.
- Expose on `window.__ironwoodInstrument`: `getGroups()` -> `[{key, stack, count}]` (live registrations per group) and `unmatchedRemovals`. Existing fields and APIs (`trackedCount`, `snapshot()`, `getSnapshot()`, `getByKey()`, `getSourcesByKey()`) and listener behavior stay unchanged; H18a-d must still pass.
- No import, no classification in this file.
- Verify: `node --check assets/dev--instrument.js`. Commit alone.

---

## 2k.4 Harness L1 Update (Option B)

`assets/dev--harness.js`, L1 row (+ one import line at module top, relative `./` specifier):
- Delta per group between before/after snapshots using `getGroups()` and `key`. For each group with `delta > 0`: `classifyStack(group.stack).origin`. Sum `theme`, `unknown`, `foreign`. `'overflow'` group delta and `unmatchedRemovals` delta count as `unknown`.
- Pass condition: `theme-delta + unknown-delta == 0`. If `getGroups` is missing: FAIL with reason `"instrument lacks getGroups"`, never pass.
- Keep cycle logic and all other rows unchanged.
- Detail always prints: `theme-origin:+N | unknown:+K | foreign (informational, not counted): type|host/path:line:col(count) top-3`, URLs without query.
- Verify: `node --check assets/dev--harness.js`. Commit alone.

---

## 2k.5 Harness H18e (Option B)

`assets/dev--harness.js`, new row H18e after H18d, same style as H18a-d: register a listener of custom type `'ironwood:h18e'` on `document` from harness code; assert `getGroups()` has a group for key `'document|ironwood:h18e'` with count 1 whose `classifyStack(...).origin` is `'theme'`; remove it; assert the group count is 0 and `unmatchedRemovals` did not change. Purpose: the classifier cannot silently label everything foreign. Commit alone.

---

## 2k.6 Docs Update

`str_replace` only, ASCII:
- `docs/qa-evidence/VERIFICATION-LEDGER.md`
- `docs/REMOVE-BEFORE-RELEASE.md`
- `docs/IMPLEMENTATION-STATUS.md` (<=8 lines)
Commit alone. Compute STALE rows from `d462a57..HEAD`.
