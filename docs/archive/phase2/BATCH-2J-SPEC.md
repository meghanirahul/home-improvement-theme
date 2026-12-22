# BATCH-2J-SPEC

Spec for Phase 2 Batch 2j fixes following gate attempt 6 = FAIL (L1).

---

## Context

Gate attempt 6 owner run at HEAD aad76ab (local, vw=1745):
- 19 PASS / 1 FAIL / 1 SKIP (H14).
- L1 FAIL: `document|visibilitychange:+51 after 3 cycles` (=17/cycle).
- L1 PASSED at gate 5 (pre-2i, other machine; now Node 24.15.0, CLI 4.9.4).
- H6 PASS (LTR left=1305, RTL right=441, vw=1745); H8 PASS; H19 PASS.
- D1 real editor: `shopify:block:select` fired on `div#tabs-h-panel-tab-1.tabs__panel`
  (`detail {sectionId,blockId:"tab-1",load:false}`) and on `details` `block-1`.
  `tab-1` is the DEFAULT tab so activation is unproven; post-RAF lines not pasted.
- L1 cause = UNKNOWN (COMPONENT-BUG / INSTRUMENT-BUG / ENV): do not guess.

---

## 2j.1 Read-only diagnosis (gate-attempt-6.md)

Create `docs/archive/phase2/gate-attempt-6.md` (ASCII only). Commit alone.
- `Select-String assets/*.js -Pattern 'visibilitychange'` findings (file:line, registration/cleanup).
- `dev--harness.js` L1 cycle description + `dev--instrument.js` counting scope (all page scripts vs theme only).
- `git diff --name-only 0c16db7..HEAD -- assets sections templates snippets layout` check.
- Verdict (`HARNESS-BUG / COMPONENT-BUG / INSTRUMENT-BUG / ENV / UNKNOWN`) with file:line,
  owner evidence, known defect 12a (`dev--harness.js:640` vs `component--toast.js:137`),
  process notes (`0c16db7` and `1b3c768` bundled).

---

## 2j.2 Attribution (dev only)

- `assets/dev--instrument.js`: when a listener add is counted, capture `new Error().stack`,
  keep the first non-instrument frame (`file + line`) per key.
- `assets/dev--harness.js`: L1 detail prints, per leaked key, the count and the top 3
  distinct source files.
Commit alone.

---

## 2j.3 Probe text helper + post-RAF lines

- `assets/dev--instrument.js`: add `window.IronwoodProbeText()` returning EXACTLY the text
  of `<pre id="design-mode-probe">` (tag counts, per-event lines, post-RAF open ids +
  aria-selected index per group).
- If the post-RAF lines (or tag counts) are missing from that text, add them.
Commit alone.

---

## 2j.4 Defect 12a (dev-only display)

- `assets/dev--harness.js:640`: read toast type from `className` (regex `toast--(\w+)`),
  not `dataset.toastType`.
- Do not touch `assets/component--toast.js` or `docs/WEB-COMPONENTS.md`.
- Dev-only display, exempt from pure-helper-first.
Commit alone.

---

## 2j.5 Browser pre-check (no commit)

- At `http://127.0.0.1:9292/pages/ironwood-harness` run `IronwoodHarness.run()` and paste
  the results box verbatim.
- If L1 passes, skip 2j.6.

---

## 2j.6 Fix by observed attribution only

Commit alone, then rerun at `http://127.0.0.1:9292/pages/ironwood-harness` and paste verbatim:
- `assets/core--*.js` or `assets/component--*.js` leak -> COMPONENT-BUG: register via
  `BaseElement.on()` (AbortController signal) or remove in `disconnectedCallback`.
  No new attributes, no `!important`.
- Non-theme source (Shopify scripts, `theme-hot-reload.js`, extension) -> ENV: make
  instrument count only theme-owned sources (`assets/core--*`, `component--*`, `theme.js`,
  `theme-i18n.js`) and print ignored sources in L1 detail so exclusion stays visible.
- `assets/dev--*` leak -> HARNESS-BUG: fix harness cleanup.
- UNKNOWN -> STOP, print attribution, no edits.
Expect 20 PASS / 1 SKIP (H14). If L1 still FAILs after one fix: STOP, no more edits.

---

## 2j.7 Docs update

`str_replace` only, ASCII only, commit alone:
- `docs/qa-evidence/VERIFICATION-LEDGER.md`: mark STALE every row whose files changed per
  `git diff --name-only <verified-hash>..HEAD -- <row files>`; record 2j.5/2j.6 run as
  `agent-run pre-check at <HEAD>, owner confirm pending`; D1 stays PARTIAL pending owner click
  on tab block 2.
- `docs/IMPLEMENTATION-STATUS.md` (<=8 lines summary): gate attempt 6 = FAIL (L1),
  2j CODE_WRITTEN / UNVERIFIED, NEXT TASK = gate attempt 7 owner evidence, no phase2 tag.
  Env note: Node 24.15.0, CLI 4.9.4, repo path `C:\shopify theme\home-improvement-theme`.

---

## 2j.8 Tags (local only, no push)

- `git tag -a memory-v1 62ad0b0 -m "memory-v1 (recreated, original tag lost)"`
- `git tag -a phase1 8c6b39e -m "phase1 (recreated, original tag lost)"`
- Skip `memory-v1.1` (no hash found). No `phase2` tag. Print `git tag -l`.
