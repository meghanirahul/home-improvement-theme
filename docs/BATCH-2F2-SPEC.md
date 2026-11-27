# BATCH-2F2-SPEC — Phase 2 Batch 2f Continued (post quota cut)

Evidence: gate attempt 2 FAILs H3, H6, H9, H10, H12, H13 + compare() 41->45 (docs/qa-evidence/phase2/gate-attempt-2.md). Verdicts so far: H9 COMPONENT-BUG; H12, H13 HARNESS-BUG; H3 HARNESS-BUG + a component deviation (7.2); H10 CASCADE (error toast queued behind earlier toasts); H6 UNKNOWN; leak UNPROVEN.

---

## 7.1 H9 component fix (assets/component--quantity-selector.js; commit)

- `_applyValue`: when newVal === previous it returns early and leaves the DOM at e.g. "99". Fix: always sync `input.value = String(newVal)` (inside the _programmatic guard) and skip only the event dispatch + announce when unchanged. Check the empty/NaN restore path for the same bug.
- Node test for any pure logic touched. H9 row reports 3 separate observations (aria-disabled at max; 99 -> 5; empty -> restored), each "observed X, expected Y".

---

## 7.2 dialog trigger binding (assets/component--dialog.js; commit)

- Read `_bindTriggers`. The 2c spec (3.2) = per-instance DELEGATED document listener bound to this.signal. If the code binds per button with the `__ironwoodDialogBound` expando, triggers inserted after the dialog connects, or re-rendered by a section reload, never open.
- If confirmed: replace with one delegated click listener per instance on document, bound to this.signal. `e.target.closest('[data-dialog-open]')` whose value === this.id -> open(trigger). A close control whose nearest ironwood-dialog/drawer is THIS element -> close() (nested: innermost only). Use the attribute names docs/WEB-COMPONENTS.md defines (drawer inherits). Remove the expando and its disconnect cleanup. Report the before/after listener count per dialog.
- If not confirmed: report file:line evidence, skip.

---

## 7.3 instrument (assets/dev--instrument.js, classic script; commit)

- On addEventListener with options.signal, register an abort handler (via the NATIVE addEventListener on the signal, uncounted) that decrements the tracked entry. Track removeEventListener too.
- Key = `targetDesc|type` (document|window|body|tag#id|tag.class). snapshot() stores per-key counts.
- compare(): console.table of key | before | after | delta; tolerance ZERO (remove the +2); FAIL if any key has a positive delta, PASS if none, SKIP if baseline tracked total = 0. Return {status, rows}.
- H18 self-test: add listener with signal then abort -> count back to baseline; add + remove without signal -> baseline.
- QA-SMOKE: one warm-up `marker` edit, snapshot(), three more edits, compare(); do NOT click Run in between.

---

## 7.4 harness (dev files; REMOVE-BEFORE-RELEASE headers; one commit per sub-item)

### a) resetState()
Before each check: close all ironwood dialogs/drawers via their API, dismiss all toasts, clearBusy test owners, remove fixtures, html dir=ltr. Do NOT force-unlock scroll or reset owner counters. If a dialog is still open or html[data-scroll-locked] remains after API close, mark the PREVIOUS check FAIL "leaked: <what>", then clean by removing the offending element only. Drop the unused `unlockScroll` import.

### b) H3: isolated fixture
Create <ironwood-dialog> with <dialog aria-label> + panel, append, `await customElements.whenDefined`, call `.open()` directly, assert html[data-scroll-locked], `.remove()`, assert released; remove fixture in finally. Never detach page dialogs (H4/H5 depend on them).

### c) H6: MutationObserver wait
Wait for data-state="open" on the drawer (MutationObserver, 2s timeout -> FAIL "timeout"). Measure `.drawer__panel`; vw = innerWidth. LTR: rect.left >= vw/2 - 1. RTL: rect.right <= vw/2 + 1. Row detail = {dir, data-state, dialog.open, left, right, vw, computed transform}. Restore dir in finally. If it still FAILs: report the values, and edit drawer CSS only if the values prove a CSS defect (own commit).

### d) H10: dismiss-first
Dismiss all toasts first; error toast visible and still present after a short-timeout info toast is gone; detail = visible count, queue count.

### e) H12: real option names + all cases
GET products.json via buildUrl -> 2nd GET asserted ok:true (2b gap 1); 404 on a nonexistent path -> ok:false typed HTTP error; GET `/` (HTML 200) -> ok:false typed invalid-JSON error; tiny timeout -> typed timeout error; customer message has no stack/status jargon. Real option names from core--request.js; one row detail per case.

### f) H13: real storage API
Real storage API (setItem/getItem/stats()); stub Storage.prototype.setItem to throw; usingFallback true and memory read works; restore in finally.

### g) H17: delegated trigger re-render
Replace a trigger with a fresh clone appended AFTER its dialog (simulates re-render of the trigger's section); click -> opens; close; lock released.

### h) Every FAIL row: "observed X, expected Y"
Keep H0-H5, H7, H8, H11, H14-H16 unchanged.

---

## 7.5 docs

QA-SMOKE gate checklist (compare procedure, H17/H18, no-JS owner steps: tab panels all visible, accordion toggles, native quantity input), REMOVE-BEFORE-RELEASE still lists every dev file.

---

## FINAL

`node --test "tests/node/*.test.mjs"` (per-file counts; baseline 101, no regression) + `shopify theme check` once. Status: Phase 2 gate attempt 2 = FAIL (H3, H6, H9, H10, H12, H13, compare); fixes CODE_WRITTEN, UNVERIFIED until owner re-runs; do NOT tag phase2; NEXT TASK = owner hard-reloads, clicks Run, runs the compare() procedure, no-JS check, loading readout, manual 11, 2a/2b F12 rerun (base-element changed in 5.6), pastes all, then gate attempt 3.
