# Phase 2 Gate — Attempt 2

**Date:** 2026-11-24  
**Operator:** Owner (manual, dev store)  
**Result: FAIL** (6 harness FAILs, compare() FAIL — gate blocked)

---

## Step 1 — Batch 2e Audit

| Item | Status | Evidence |
|------|--------|----------|
| a) `dev--instrument.js` classic before modules, double-install guard | ✅ PRESENT | 7603897; harness.js:18-19 guard; dev-harness.liquid:333 classic before line 335+ modules |
| a) `compare()` returns SKIP when baseline tracked count is 0 | ✅ PRESENT | harness.js:633-638 |
| a) `run()` per-check try/catch + 5s timeout | ✅ PRESENT | harness.js:57-70 |
| a) `run()` always prints table + final line, sets `IronwoodHarness.last`, renders into `<pre id="harness-results">` | ✅ PRESENT | harness.js:693,709,715-726 |
| a) H0 upgrade markers | ✅ PRESENT | harness.js:92-120 |
| a) H15 detach/re-append dialog | ✅ PRESENT | harness.js:605-642 |
| a) Loading readout via MutationObserver | ✅ PRESENT | harness.js:816-819 |
| b) H0 FAILs on `data-init-failed` | ✅ ADDED | commit 3a5a9c4 |
| c) H16 toast:dismissed fires exactly once | ✅ ADDED | commit ee457fb |
| d) `docs/WEB-COMPONENTS.md` selectors — tabs `.tabs__list`/`data-tab-target`, drawer `data-dialog-open`/`<dialog>` child, accordion `data-single-open` | ✅ MATCH | WEB-COMPONENTS.md:173,255,302-304; no-JS fallback "All panels + their headings are visible; tablist is hidden" (line 296) |
| e) `component--`/`dev--` in layout/ and sections/ (excl. dev-harness.liquid) | ✅ CLEAN | Select-String returned 0 results — no production wiring |
| f) `docs/REMOVE-BEFORE-RELEASE.md` lists `dev--instrument.js`; removal check | ✅ LISTED | REMOVE-BEFORE-RELEASE.md:15,33; check command output: dev--harness.css, dev--harness.js, dev--instrument.js, dev-harness.liquid — expected (templates/customers dir error is OS permission on directory, not a file match) |

**Step 1 TODOs remaining: 0**

---

## Step 2 — Owner Evidence (verbatim)

```
✅ PASS H0 upgrade markers — all elements upgraded
✅ PASS H1 dialog focus return
✅ PASS H2 nested scroll-lock — both open: true, after inner close: true, after outer close (unlocked): true
❌ FAIL H3 remove open dialog — was locked: false, released after remove: true
✅ PASS H4 non-dismissable — dialog stayed open after cancel
✅ PASS H5 backdrop click — backdrop closes: true, panel+backdrop stays: true
❌ FAIL H6 drawer side=end — LTR right half: false, RTL left half: false
✅ PASS H7 accordion single-open — first closed: true, second open: true
✅ PASS H8 tabs keyboard — ArrowRight: true, End: true
❌ FAIL H9 quantity — atMaxDisabled: true, clamped: false, restored: true
❌ FAIL H10 toast — max3: true, dedupe: true, shortGone: true, errorPersists: false
✅ PASS H11 busy — both busy: true, after clear A: true, after clear B (released): true
❌ FAIL H12 request — GET / returned ok:false
❌ FAIL H13 storage fallback — threw: store.meta is not a function
⏭ SKIP H14 privacy consent — privacyApiAvailable() = false — Customer Privacy API not loaded

PHASE 2 HARNESS: 9 PASS / 6 FAIL / 1 SKIP
```

### IronwoodHarness.snapshot() (verbatim)

```
dev--harness.js:620 [IronwoodHarness] snapshot() 
{trackedListeners: 41, openDialogs: 0, scrollLocked: false}
{trackedListeners: 41, openDialogs: 0, scrollLocked: false}
openDialogs: 0
scrollLocked: false
trackedListeners: 41
```

### IronwoodHarness.compare() (verbatim)

```
dev--harness.js:659 
(index)  status    snapshot  current   listenerOk  dialogsOk  lockOk
0        'FAIL'    {…}       {…}       false        true       true

{status: 'FAIL', snapshot: {…}, current: {…}, listenerOk: false, dialogsOk: true, lockOk: true}
current:  {trackedListeners: 45, openDialogs: 0, scrollLocked: false}
snapshot: {trackedListeners: 41, openDialogs: 0, scrollLocked: false}
status: "FAIL"
```

### Busy/Spinner manual output (verbatim)

```
setBusy owner A=aria-busy="true" | data-loading=true | spinner.hidden=true
setBusy owner B=aria-busy="true" | data-loading=true | spinner.hidden=true
clearBusy owner A=aria-busy="true" | data-loading=true | spinner.hidden=true
clearBusy owner B=aria-busy="null" | data-loading=false | spinner.hidden=true
Show spinner=aria-busy="null" | data-loading=false | spinner.hidden=false
Hide spinner=aria-busy="null" | data-loading=false | spinner.hidden=true
```

### Batch 2b console rerun (verbatim)

```
4) snapshot: {apiAvailable: false, analytics: false, marketing: false, preferences: false, canPersist: false}

(index)  test                                    status
0        '1) abort/stale (1st GET aborted)'      'PASS'
1        '2) oldest-entry eviction (a gone)'     'PASS'
2        '2) TTL expiry (b expired)'             'PASS'
3        '3) versioned write/read'               'PASS'
4        '3) corrupted-JSON recovery'            'PASS'
5        '3) fallback flag (type=boolean)'       'PASS'
6        '4) privacy safe default (canPersist=false)' 'PASS'

BATCH 2b: ALL 7 CHECKS PASS
```

---

## Gate Logic Application

| Criterion | Result |
|-----------|--------|
| H3 | ❌ FAIL |
| H6 | ❌ FAIL |
| H9 | ❌ FAIL |
| H10 | ❌ FAIL |
| H12 | ❌ FAIL |
| H13 | ❌ FAIL |
| H14 | ⏭ SKIP (explained: Customer Privacy API not loaded in preview — acceptable) |
| compare() | ❌ FAIL (listener leak: 41→45) |
| Batch 2b | ✅ ALL 7 PASS |
| Step 1 TODOs | ✅ 0 remaining (H0 data-init-failed: 3a5a9c4; H16: ee457fb) |

**Gate attempt 2 = FAIL**

Failing checks: H3, H6, H9, H10, H12, H13 + compare() listener leak.

**Phase 2 status: CODE_WRITTEN / UNVERIFIED** (unchanged)  
**No `phase2` tag.**  
**NEXT TASK: Fix failing harness checks H3, H6, H9, H10, H12, H13 + compare() listener leak, then gate attempt 3.**
