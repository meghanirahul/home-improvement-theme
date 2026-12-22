# Gate Attempt 6 Run 2 Evidence

**Date:** 2026-12-18
**HEAD at run:** d462a57
**Store:** demo-zzhohmdk (note: gate 5 L1 PASS was on store theme-dev-frptbhox)
**Verdict:** FAIL (L1 only)

---

## Observed vs Expected

- **Expected:** All rows PASS except H14 SKIP (no Playwright/browser automation in Phase 2).
- **Observed:** 19 PASS / 1 FAIL (L1) / 1 SKIP (H14).
  - PASS: H0-H13, H15-H19 (`H19 accOpened:true accLoad:true sibClosed:true desel:true tabActivated:true h19c:true`).
  - H6: LTR `left=1479 vw=1920`, RTL `right=441`.
  - H10 detail still prints `type:?` (known defect 12a, deferred to Phase 3).
  - L1 FAIL: `Leaks after 3 cycles (APPROXIMATE): document|visibilitychange:+99 [b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763(99)]`.
    Earlier run of the same test at HEAD aad76ab reported `+51` (`docs/archive/phase2/gate-attempt-6.md`).

---

## D1 Real-Editor Probe (Owner, designMode)

Full probe output at HEAD d462a57 on store demo-zzhohmdk:

```text
mode:designMode | [data-shopify-editor-block] total:6 (details:3, div:3)
[07:09:35.338] shopify:block:select | target:details [data-shopify-editor-block={"id":"template--29055720063175__harness__block-2","domId":"block-2","type":"item"}] | detail:{"sectionId":"template--29055720063175__harness","blockId":"block-2","load":false}
[07:09:35.356] post-RAF (2 RAF, after shopify:block:select) | open-accordion=acc-0:[template--29055720063175__harness__block-2]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=0; tabs-v:aria-selected=0
[07:09:38.495] shopify:block:deselect | target:details [... block-2 ...] | detail:{"sectionId":"template--29055720063175__harness","blockId":"block-2"}
[07:09:38.496] shopify:block:select | target:div#tabs-h-panel-tab-2.tabs__panel [data-shopify-editor-block={"id":"template--29055720063175__harness__tab-2","domId":"tab-2","type":"tab"}] | detail:{"sectionId":"template--29055720063175__harness","blockId":"tab-2","load":false}
[07:09:38.525] post-RAF (after shopify:block:deselect) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0
[07:09:38.526] post-RAF (after shopify:block:select) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0
[07:09:48.834] shopify:block:deselect | target:div#tabs-h-panel-tab-2.tabs__panel | detail:{"sectionId":"template--29055720063175__harness","blockId":"tab-2"}
[07:09:48.857] post-RAF (after shopify:block:deselect) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0
```

Owner-observed: tab blocks listed in sidebar; tab blocks 1, 2, 3 each activate their panel; accordion items open.

---

## Store-Change Note

- Gate 5 L1 PASS was observed on dev store `theme-dev-frptbhox`.
- Gate 6 Run 2 was executed on dev store `demo-zzhohmdk`, where the Shopify storefront/platform script `b1213a1c2wc659c192pbb476f8cmde3b20dcm.js` registers `visibilitychange` listeners on `document` during the L1 cycles.

---

## Classification

- **Verdict:** `ENV-suspect` (platform script), NOT proven.
- **For:**
  - Single non-theme file attributed (`b1213a1c2wc659c192pbb476f8cmde3b20dcm.js`).
  - Zero `visibilitychange` or `visibility` matches in `assets/*.js`.
  - Count varies across runs (`+51` at `aad76ab`, `+99` at `d462a57`).
  - Dev store changed since the last L1 PASS (`theme-dev-frptbhox` -> `demo-zzhohmdk`).
- **Against:**
  - Not yet attributed to a full origin URL (instrument stripped path to basename only).
- **Counter-risk:**
  - A platform script wrapping `document.addEventListener` after `dev--instrument.js` could hide a theme caller behind its wrapper frame. Classification must inspect ALL stack frames and fail closed.

---

## STEP 1 Read-Only Findings

### 1a) `docs/archive/phase2/BATCH-2J-SPEC.md` items 1-8

1. `2j.1 Read-only diagnosis (gate-attempt-6.md)`: DONE (`5f0879c`)
2. `2j.2 Attribution (dev only)`: DONE (`80370e4`)
3. `2j.3 Probe text helper + post-RAF lines`: DONE (`d462a57`)
4. `2j.4 Defect 12a (dev-only display)`: TODO (not executed in 2k)
5. `2j.5 Browser pre-check (no commit)`: TODO (not executed in 2k; owner ran gate-6 run 2 at `d462a57`)
6. `2j.6 Fix by observed attribution only`: SUPERSEDED by 2k (L1 attribution/classification)
7. `2j.7 Docs update`: TODO / SUPERSEDED by 2k.6 (not executed in 2k)
8. `2j.8 Tags (local only, no push)`: TODO (not executed in 2k)

### 1b) `assets/dev--instrument.js` inspection

- Wrapping and registry: `assets/dev--instrument.js:42-48, 71-185`.
- **(i) Fields stored per registration:** No per-listener entry object is stored. `_inc(k, src)` (`:99-106`) increments `_byKey[k]` (integer count for `"targetDesc|type"`) and `_sourcesByKey[k][src]` (integer count for `"file:line"`). For signal-aborted listeners (`:124-131`), an uncounted `abort` listener on `opts.signal` captures `(k, src)` and calls `_dec(k, src)`. On manual `document.removeEventListener` (`:137-141`), `_dec(k)` is called without `src`, so `_sourcesByKey[k]` is not decremented on manual remove.
- **(ii) How the source frame is chosen:** `_callerSource()` (`:71-97`) captures `(new Error()).stack || ''`, splits on `\n`, skips empty lines, `'Error'`, and any frame containing `'dev--instrument.js'`, and returns the FIRST remaining frame parsed as `assets/<rest>:<line>`, `ext:<basename>:<line>`, or `<basename>:<line>` (falling back to `line.slice(0, 80)` or `'unknown'`).
- **(iii) Is `Error.stackTraceLimit` raised?** No. `Error.stackTraceLimit` is not set or modified anywhere in `assets/dev--instrument.js`.
- **(iv) How counts reach `assets/dev--harness.js`:** Via `window.__ironwoodInstrument`:
  - `getByKey()` (`assets/dev--instrument.js:182` -> `assets/dev--harness.js:1116,1144`)
  - `getSourcesByKey()` (`assets/dev--instrument.js:183` -> `assets/dev--harness.js:1117,1145`)
  - `trackedCount` (`assets/dev--instrument.js:169` -> `assets/dev--harness.js:955,960,965,970,974`)
  - `snapshot()` (`assets/dev--instrument.js:171-179` -> `assets/dev--harness.js:1188`)

### 1c) `assets/dev--harness.js` inspection

- `H18a-d` (`_h18_instrumentSelfTest`): `assets/dev--harness.js:951-979`.
- `L1` (`_l1_leakSimulation`): `assets/dev--harness.js:1108-1181` (cycle body `:1121-1141`, delta computation `:1144-1174`, pass condition `:1176`, detail builder `:1154-1180`).

### 1d) Script loading mode and import capability (STOP TRIGGER)

- `assets/dev--instrument.js` is loaded as a **classic (non-module, synchronous)** script at `sections/dev-harness.liquid:361`:
  `<script src="{{ 'dev--instrument.js' | asset_url }}"></script>`
  It loads synchronously **before** all module scripts (`sections/dev-harness.liquid:363-374`, and before `layout/theme.liquid:65` `<script src="{{ 'theme.js' | asset_url }}" type="module"></script>`).
  Because it is a classic script, `assets/dev--instrument.js` **cannot** use static ES `import` statements to import `assets/dev--listener-logic.js`.
- `assets/dev--harness.js` is loaded as an **ES module** at `sections/dev-harness.liquid:374`:
  `<script type="module" src="{{ 'dev--harness.js' | asset_url }}"></script>`
  It loads **after** `dev--instrument.js` and the component module scripts (`sections/dev-harness.liquid:363-373`). It can import other ES module assets.
- **Stop condition met:** STEP 1d shows `dev--instrument.js` is a classic script. Per 2k instructions, stop after committing 2k.1 and report to owner before implementing 2k.2/2k.3.

### 1e) `visibilitychange` search across `assets/*.js`

- `Select-String -Path assets/*.js -Pattern 'visibilitychange','visibility'`: 0 matches.

---

## Owner Run 2 (Dirty Tree Evidence)

Owner run 2, store demo-zzhohmdk (/pages/contact?view=ironwood-harness), viewport 1745. State = 1a14aaa plus uncommitted IDE-format diffs to assets/dev--harness.js, assets/dev--instrument.js, sections/dev-harness.liquid (stat printed in STEP 0a; stashed as pre-2k-ide-format-wip, not committed). Because the state is not a clean hash, these results are recorded as owner-run evidence with verified-hash n/a.
Harness: H0-H13 and H15-H19 PASS; H14 SKIP (privacy API absent); L1 FAIL.
H6: LTR left=1305 vw=1745 (need >=872) true | RTL right=441 (need <=874) true.
L1: Leaks after 3 cycles (APPROXIMATE): document|visibilitychange:+94 [b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763(94)]. Earlier runs: +51, +99.
H10 detail prints type:? (known defect 12a, deferred to Phase 3).
D1 design-mode probe, full text:
```text
mode:designMode | [data-shopify-editor-block] total:6 (details:3, div:3)
[09:13:40.984] shopify:block:select | mode:designMode | target:details [data-shopify-editor-block={"id":"template--29055720063175__harness__block-3","domId":"block-3","type":"item"}] | detail:{"sectionId":"template--29055720063175__harness","blockId":"block-3","load":false}
[09:13:41.002] post-RAF (2 RAF, after shopify:block:select) | open-accordion=acc-0:[template--29055720063175__harness__block-3]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=0; tabs-v:aria-selected=0
[09:13:42.559] shopify:block:deselect | mode:designMode | target:details [data-shopify-editor-block={"id":"template--29055720063175__harness__block-3","domId":"block-3","type":"item"}] | detail:{"sectionId":"template--29055720063175__harness","blockId":"block-3"}
[09:13:42.559] shopify:block:select | mode:designMode | target:div#tabs-h-panel-tab-2.tabs__panel [data-shopify-editor-block={"id":"template--29055720063175__harness__tab-2","domId":"tab-2","type":"tab"}] | detail:{"sectionId":"template--29055720063175__harness","blockId":"tab-2","load":false}
[09:13:42.586] post-RAF (2 RAF, after shopify:block:deselect) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0
[09:13:42.586] post-RAF (2 RAF, after shopify:block:select) | open-accordion=acc-0:[]; acc-1:[Multi A (starts open),Multi B (starts open)] | tabs=tabs-h:aria-selected=1; tabs-v:aria-selected=0
```
Owner-verified (manual): accordion block-3 opened; tab-2 activated; tab blocks 1,2,3 listed and activating in the sidebar.
