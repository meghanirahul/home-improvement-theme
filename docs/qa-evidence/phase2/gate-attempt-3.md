# Phase 2 Gate — Attempt 3

**Date:** 2026-11-29  
**Gate result:** ❌ FAIL  
**Reason:** H6 FAIL, H10 FAIL, compare() FAIL (listenerOk=false), H18 console self-test not in owner evidence, Editor block select FAIL, Tab arrow keys FAIL.  
**Next task:** Fix H6 (drawer side=end positioning), H10 (toast errorPersists), compare() listener leak; provide H18 console evidence; fix editor block select + tab ArrowRight/Left; re-run gate.

---

## Step 0 — Git State

```
On branch master
modified: docs/QA-SMOKE.md   ← 1 insertion/deletion (LF→CRLF marker; not clean)
```

**git log --oneline -15:**
```
6fcafda docs(session15): gate-attempt-3 checklist committed — BLOCKED on browser QA; node 101/101 pass, theme check 62 files 0 offenses
15a9967 docs(7.5): QA-SMOKE gate attempt 3 section -- compare() procedure, H17/H18, no-JS checks, REMOVE-BEFORE-RELEASE table
c1332ff fix(7.4a-g): harness -- resetState API-only close+leak detection, H3 isolated fixture, H6 MutationObserver, H10 dismiss-first, H12 real-shape cases, H13 real API, H17 delegated re-render, compare() per-key zero-tolerance; drop unlockScroll import
a6a0560 fix(7.3): instrument -- per-key tracking, signal-abort decrement via native abort handler, getByKey() for compare; H18 self-test documented
1d075d6 fix(7.2): dialog delegated trigger -- replace per-button expando with one document delegated click listener per instance bound to this.signal; triggers inserted after connect or section-rerender always work
825ddff fix(7.1): quantity-selector _applyValue always syncs input.value=String(newVal) before early-return on unchanged value — H9 DOM-sync bug
9050251 wip 2f harness: partial H10 dismiss-first, H12 HTML-body case, resetState draft
3c051a7 docs(batch-2f2): create BATCH-2F2-SPEC.md verbatim from spec
b768cdf docs(batch-2f): create BATCH-2F-SPEC.md verbatim from spec
d257f7c docs(gate): phase2 gate attempt 2 — FAIL (H3/H6/H9/H10/H12/H13+compare leak)
ee457fb feat(5.6/E5): add H16 — theme:toast:dismissed fires exactly once per toast
3a5a9c4 fix(5.6): H0 FAILs on data-init-failed elements
7603897 fix(5.8): harness rewrites — dev--instrument.js classic script before modules; run() per-check timeout/try/catch+[H#] log; table+final to page pre#harness-results; compare() SKIP on 0 baseline; H0 upgrade markers; H15 dialog rebind; loading readout MutationObserver; upgrade marker attrs on all 7 components; QA-SMOKE gate attempt 1 results
d7985b0 fix(5.9): responsive-image -- src=largest width<=image.width; omit fetchpriority when auto; remove forloop.first override
ceb204c fix(5.5-5.7): toast double-dismissed (_cleanupDone guard); base-element init try/catch+data-init-failed; dialog rebind after detach
```

## Step 0 — Commit Hash Map

| Fix | File | Hash |
|-----|------|------|
| H9 quantity sync | assets/component--quantity-selector.js | `825ddff` |
| H10 toast dismiss-first | assets/dev--harness.js | `c1332ff` |
| H12 real-shape cases | assets/dev--harness.js | `c1332ff` |
| H13 real API | assets/dev--harness.js | `c1332ff` |
| H3 isolated fixture | assets/dev--harness.js | `c1332ff` |
| H6 MutationObserver | assets/dev--harness.js | `c1332ff` |
| H17 delegated re-render | assets/dev--harness.js | `c1332ff` |
| H18 instrument self-test documented | assets/dev--instrument.js | `a6a0560` |
| compare() per-key zero-tolerance | assets/dev--harness.js | `c1332ff` |
| dialog delegated trigger | assets/component--dialog.js | `1d075d6` |

## Step 0 — run() Row Count

`run()` emits 18 rows: H0–H17 (lines 907–926, `dev--harness.js`).  
**H18 is NOT a `run()` row** — it is a console self-test documented in QA-SMOKE.md § "H18 Self-Test".  
H18 console self-test evidence: **NOT PROVIDED in owner evidence** → TODO.

## Step 0 — Automated Tests

- **node --test tests/node/*.test.mjs:** 101 pass / 0 fail ✅ (baseline met)
- **shopify theme check:** 62 files inspected, 0 offenses ✅

## Step 0 — Pure Logic Changes Without Node Test

7.1 (`_applyValue` DOM-sync) and 7.2 (dialog delegated trigger) are pure logic changes with **no new node test** covering them. Covered only by browser harness H9/H17. → Noted; not blocking (harness PASS reported for H9/H17).

---

## Owner Evidence (verbatim)

✅ PASS H0 upgrade markers — all elements upgraded  
✅ PASS H1 dialog focus return  
✅ PASS H2 nested scroll-lock — both open: true, after inner close: true, after outer close (unlocked): true  
✅ PASS H3 remove open dialog — observed wasLocked: true, released after remove(): true  
✅ PASS H4 non-dismissable — dialog stayed open after cancel  
✅ PASS H5 backdrop click — backdrop closes: true, panel+backdrop stays: true  
❌ FAIL H6 drawer side=end — LTR left=772 vw=1920 (need >=959): false | RTL right=1148 vw=1920 (need <=961): false  
✅ PASS H7 accordion single-open — first closed: true, second open: true  
✅ PASS H8 tabs keyboard — ArrowRight: true, End: true  
✅ PASS H9 quantity — atMaxDisabled: true, clamped: true, restored: true  
❌ FAIL H10 toast — observed max3: true (visible=3), dedupe: true, shortGone: true, errorPersists: false (visible=3)  
✅ PASS H11 busy — both busy: true, after clear A: true, after clear B (released): true | dirty precondition: toast#toast-4, toast#toast-5, toast#toast-6  
✅ PASS H12 request — case1 2nd-GET-products.json: ok=true | case2 404: ok=false aborted=false error="An error occurred. Please try again." | case3 HTML-200: ok=false aborted=false error="An error occurred. Please try again." | case4 tiny-timeout: ok=false aborted=true error=null | case5 jargon: false "An error occurred. Please try again." | dirty precondition: toast#toast-4, toast#toast-5, toast#toast-6  
✅ PASS H13 storage fallback — observed usingFallback: true (expected true), memoryReadWorks: true (expected true) | dirty precondition: toast#toast-7, toast#toast-8  
⏭ SKIP H14 privacy consent — privacyApiAvailable() = false — Customer Privacy API not loaded  
✅ PASS H15 dialog rebind — reopened after detach+reappend: true, lock released: true | dirty precondition: toast#toast-7, toast#toast-8  
✅ PASS H16 toast dismissed once — theme:toast:dismissed fired 1 time(s) for 1 toast (expected 1)  
✅ PASS H17 delegated trigger re-render — observed opened: true (expected true), lock released: true (expected true)

**PHASE 2 HARNESS: 15 PASS / 2 FAIL / 1 SKIP**

---

## compare() Output (verbatim)

```
[IronwoodHarness] compare() per-key delta:
key                              before  after  delta
document|click                   6       30     24
document|theme:section:reinit    4       22     18
document|shopify:block:select    5       29     24
document|shopify:block:deselect  3       15     12
document|theme:toast             1       7      6
document|theme:cart:updated      1       1      0
document|theme:cart:error        1       1      0
document|theme:drawer:opened     1       1      0
document|theme:drawer:closed     1       1      0
document|theme:dialog:opened     1       1      0
document|theme:dialog:closed     1       1      0
document|theme:variant:changed   1       1      0
document|theme:search:opened     1       1      0
document|theme:search:closed     1       1      0
document|theme:quantity:changed  1       1      0
document|theme:toast:shown       1       1      0
document|theme:toast:dismissed   1       1      0
document|theme:busy:changed      1       1      0
document|shopify:section:load    2       3      1
document|shopify:section:unload  2       3      1
document|shopify:section:reorder 2       3      1
document|mousemove               2       2      0
document|keydown                 2       2      0
document|scroll                  3       4      1
document|mouseout                1       1      0
document|pointerup               1       1      0
document|wheel                   1       1      0
document|keyup                   1       1      0
document|contextmenu             1       1      0

totalDelta: 88 | dialogsOk: true | lockOk: true | listenerOk: false | status: FAIL
```

---

## Manual Checks (verbatim)

```
all four loading indicator working
setBusy owner A=aria-busy="true" | data-loading=true | spinner.hidden=true
setBusy owner B=aria-busy="true" | data-loading=true | spinner.hidden=true
clearBusy owner A=aria-busy="true" | data-loading=true | spinner.hidden=true
clearBusy owner B=aria-busy="null" | data-loading=false | spinner.hidden=true
Show spinner=aria-busy="null" | data-loading=false | spinner.hidden=false
Hide spinner=aria-busy="null" | data-loading=false | spinner.hidden=true

tab panels all visible -> PASS
accordion toggles -> PASS
quantity shows the native number input -> PASS

Tab / Shift+Tab inside open dialog — focus must stay within panel -> PASS
Esc closes dialog (unless data-dismissable="false") -> PASS
Focus returns to trigger after dialog closes -> PASS
Drawer sides in RTL: start drawer on the right, end drawer on the left -> PASS
Tab arrow keys: ArrowRight/Left navigate tabs; End/Home jump -> FAIL
Vertical tabs: ArrowDown/Up navigate; manual mode needs Enter/Space to activate -> PASS
Disabled tab is skipped by arrow keys -> PASS
Reduced-motion emulation (DevTools): no animations, static spinner -> PASS
320px viewport / 200% zoom: no overflow or clipped controls -> PASS
No-JS fallback (disable JS): tabs panels all visible, accordion works as native details, quantity shows native input with spin buttons -> PASS
Editor block select: selecting a block should open/focus its accordion item or activate its tab -> FAIL
```

---

## Batch 2a + 2b Checks (verbatim)

**2a:**
```
window.__ironwoodInitialised = true
window.themeI18n = {
  "accessibility": {
    "loading": "Loading…",
    "close": "Close",
    "open": "Open",
    "quantity_increase": "Increase quantity",
    "quantity_decrease": "Decrease quantity",
    "error_generic": "An error occurred. Please try again."
  }
}
```

**2b (7 checks):**
```
(index) test                              status
0       '1) abort/stale (1st GET aborted)' 'PASS'
1       '2) oldest-entry eviction (a gone)' 'PASS'
2       '2) TTL expiry (b expired)'         'PASS'
3       '3) versioned write/read'           'PASS'
4       '3) corrupted-JSON recovery'        'PASS'
5       '3) fallback flag (type=boolean)'   'PASS'
6       '4) privacy safe default (canPersist=false)' 'PASS'
BATCH 2b: ALL 7 CHECKS PASS
```

---

## Gate Decision

**GATE ATTEMPT 3: ❌ FAIL**

Non-PASS items (gate rule: any FAIL or missing evidence = FAIL, no softening):

| Item | Observed | Expected | Verdict |
|------|----------|----------|---------|
| H6 drawer side=end | LTR left=772 vw=1920 (need ≥959): false; RTL right=1148 vw=1920 (need ≤961): false | Both position checks true | ❌ FAIL |
| H10 toast errorPersists | errorPersists: false (visible=3) | errorPersists: true (error toast stays when others dismissed) | ❌ FAIL |
| compare() listenerOk | totalDelta=88, listenerOk=false | listenerOk=true (zero delta on tracked keys) | ❌ FAIL |
| H18 console self-test | Not in owner evidence | H18a/H18b/H18c/H18d all PASS | ❌ NOT PROVIDED |
| Tab arrow keys (manual) | FAIL | ArrowRight/Left navigate tabs; End/Home jump | ❌ FAIL |
| Editor block select (manual) | FAIL | Selecting a block opens/activates its accordion item or tab | ❌ FAIL |

**Phase 2 status remains: CODE_WRITTEN / UNVERIFIED**  
**No tag. No DONE.**  
**NEXT TASK:** Fix H6 drawer positioning, H10 errorPersists, compare() listener leak; provide H18 self-test console output; fix tab ArrowRight/Left and editor block select; re-run gate attempt 4.
