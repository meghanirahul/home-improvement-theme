# Batch 2f — Fix Phase 2 Gate Attempt 2 FAILs

Evidence: docs/qa-evidence/phase2/gate-attempt-2.md (verbatim owner output). FAILs: H3 (remove open dialog -> lock released), H6 (drawer side=end: LTR right half, RTL left half), H9 (quantity clamp), H10 (toast errorPersists), H12 (GET / ok:false), H13 (`store.meta is not a function`), compare() listener growth 41->45. H15 (detach/re-append dialog) is not listed as FAIL; H3 is a similar scenario, so find what differs.

## 6.0 DIAGNOSE (no edits; PowerShell Select-String, no grep, no &&). One line per failing check: verbatim FAIL detail from the evidence file | harness assertion file:line | component/module code file:line | verdict HARNESS-BUG / COMPONENT-BUG / CASCADE (earlier check left state) / ENV / UNKNOWN. Probes:
 - H3: does it assert "no data-scroll-locked" while another owner could still hold the lock (earlier check leaked)? What does H15 do differently? Does disconnectedCallback release the lock synchronously?
 - H6: what element is measured (dialog vs panel), when (after transition end?), is dir set before open, is the drawer actually a <dialog> open via showModal, is a prior RTL state left set?
 - H9: does the component ignore harness-dispatched synthetic `input`/`change` (programmatic-set guard flag)? Which events/properties does the harness set?
 - H10: is the error toast visible or still queued behind earlier toasts at check time? Default timeout logic for error; did the `_cleanupDone`/clearTimeout change (ceb204c) alter persistence?
 - H12: URL and options used; real core--request.js option names and returned error type; is the expectation wrong (e.g. `/` returns HTML, so ok:false is correct)?
 - H13: real export/method names in core--storage.js vs `store.meta`.
 - Leak: list every document/window/body listener added in component--*.js, core--*.js and dev--harness.js WITHOUT this.signal / AbortController (file:line). Does run() itself add listeners that survive (H16 document listener, event log)?

## 6.1 HARNESS isolation (dev files; one commit): run() calls resetState() before each check: close all open ironwood dialogs/drawers via API, clear/record html[data-scroll-locked] (a dirty state before a check = row detail "dirty precondition: <what>"), restore html dir=ltr, dismiss all toasts, clearBusy test owners, remove stray fixtures; each check cleans up in try/finally. Every FAIL row gets detail "observed X, expected Y".

## 6.2 snapshot/compare breakdown (dev--instrument.js + dev--harness.js; one commit): snapshot() stores counts keyed by `targetDesc|eventType`; compare() prints a delta table by key and returns FAIL only for keys with a positive delta, PASS otherwise, SKIP if baseline is 0. Document in QA-SMOKE: one warm-up edit, snapshot(), three `marker` edits, compare(); do NOT click Run in between.

## 6.3 FIXES by verdict (one commit per check; minimal diffs):
 - HARNESS-BUG: fix the harness. COMPONENT-BUG: fix the component, with a node test if the logic is pure. CASCADE: covered by 6.1. UNKNOWN: do not guess; make the row detail show observed vs expected and report it.
 - Leak: fix only the listeners from 6.0 that provably lack signal cleanup; otherwise report and wait for the 6.2 breakdown.
 - H13 uses the real storage API names. H12 gets expectations corrected only if 6.0 shows the harness was wrong; also keep the typed-error cases (404, invalid JSON, timeout) distinct.
 - Docs ambiguous or contradictory: skip that item, report it, continue.

## FINAL: `node --test "tests/node/*.test.mjs"` (per-file counts; no regression from 101) + `shopify theme check` once. Status: Phase 2 gate attempt 2 = FAIL (list); fixes CODE_WRITTEN, UNVERIFIED until owner re-runs the harness; do NOT tag phase2; NEXT TASK = owner re-runs the harness and pastes the results, then gate attempt 3.
