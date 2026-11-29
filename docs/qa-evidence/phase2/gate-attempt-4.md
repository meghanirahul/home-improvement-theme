# Phase 2 Gate - Attempt 4

**Date prepared:** 2026-11-29  
**Code baseline:** HEAD = 56f7878 (after IMPLEMENTATION-STATUS correction)  
**Harness code baseline:** 824029b (H18 wired, H8 rewrite, H19 added, H10 poll-wait, L1 added)  
**Gate result:** PENDING — awaiting owner browser QA  

---

## Pre-flight (automated — PASS)

| Check | Result |
|-------|--------|
| `node --test tests/node/*.test.mjs` | 101/101 PASS |
| `shopify theme check` | 62 files, 0 offenses |
| All session-16 fixes committed | HEAD = 56f7878 |

---

## Step 1 — Open Harness Page

1. `shopify theme dev --store theme-dev-frptbhox` (if not already running)
2. Navigate to `/?view=harness` (or the dev-harness route in the theme)
3. **Hard-reload** (Ctrl+Shift+R) to ensure no stale JS

---

## Step 2 — Run Automated Harness

Open DevTools console and run:

```js
await IronwoodHarness.run()
```

Expected: all rows H0–L1 show PASS. Record full console output below.

### H0–L1 Results

| Row | Expected | Actual | PASS/FAIL |
|-----|----------|--------|-----------|
| H0 | All 7 upgraded | | |
| H1 | Dialog focus-return | | |
| H2 | Nested scroll-lock | | |
| H3 | Remove open dialog → scroll-lock released | | |
| H4 | Non-dismissable: Esc/backdrop ignored | | |
| H5 | Backdrop click closes; non-dismissable keeps open | | |
| H6 | Drawer side=end: LTR right half, RTL left half | | |
| H7 | Accordion single-open: B closes A | | |
| H8 | Tab keys: ArrowRight/Left/End/Home (H-auto LTR+RTL); ArrowDown/Up/Enter/disabled-skip (V-manual) | | |
| H9 | Quantity: max-disable, clamp, restore | | |
| H10 | Toast: max-3, dedupe, short-timeout, error-persists after zero-clear | | |
| H11 | setBusy/clearBusy multi-owner counter | | |
| H12 | Request: abort-stale, 404, HTML-200, timeout, non-JSON | | |
| H13 | Storage: namespaced read/write, corrupted-JSON recovery, fallback flag | | |
| H14 | Privacy: canPersist=false (SKIP expected — no Customer Privacy API in preview) | | |
| H15 | Dialog rebind after detach+reappend | | |
| H16 | Toast dismissed-once: TOAST_DISMISSED fires exactly 1× per toast | | |
| H17 | Delegated trigger re-render: trigger added after section re-render opens dialog | | |
| H18 | Instrument self-test: signal-counted, abort-decremented, manual-counted, removeEventListener-decremented | | |
| H19 | Block select/deselect: accordion opens item; tab activates panel; deselect restores | | |
| L1 | Leak sim: 3x section-reload, zero per-key delta (APPROXIMATE) | | |

---

## Step 3 — compare() Listener Leak Check

```js
IronwoodHarness.compare()
```

Expected: `listenerOk: true`, all per-key deltas = 0.

| Field | Expected | Actual |
|-------|----------|--------|
| listenerOk | true | |
| All per-key deltas | 0 | |

---

## Step 4 — Manual Checks

### M-DrawerRTL — Drawer RTL Side Positioning

1. Add `dir="rtl"` to `<html>` temporarily
2. Open drawer with `side="start"` → should appear on RIGHT
3. Open drawer with `side="end"` → should appear on LEFT
4. Restore `dir="ltr"`

| Check | Result |
|-------|--------|
| side=start in RTL → right | |
| side=end in RTL → left | |

### M-ReducedMotion — No Animation When Reduced

1. Enable OS/browser reduced motion setting
2. Open dialog, drawer, toast — confirm no transitions

| Check | Result |
|-------|--------|
| Dialog: no transition | |
| Drawer: no transition | |
| Toast: no transition | |

### M-Zoom — 320px / 200% Zoom No Overflow

1. Set viewport to 320px wide OR set browser zoom to 200%
2. Open dialog → no horizontal overflow
3. Open drawer → no horizontal overflow

| Check | Result |
|-------|--------|
| Dialog at 320px: no overflow | |
| Drawer at 320px: no overflow | |

---

## Step 5 — Real Editor Block Select (OPTIONAL — requires Shopify editor)

1. Open theme in Shopify Theme Editor
2. Navigate to a page that has accordion + tabs sections
3. Click a block in the sidebar → verify accordion item opens / tab activates
4. Click away → verify deselect restores state

| Check | Result |
|-------|--------|
| Accordion block click opens item | |
| Tab block click activates panel | |
| Deselect restores state | |

> Note: H19 covers synthetic dispatch in harness. This step adds real-editor confidence.

---

## Gate 4 Decision

| Condition | Status |
|-----------|--------|
| H0–H13, H15–H19, L1: all PASS | |
| H14: SKIP (expected) | |
| compare(): listenerOk=true | |
| M-DrawerRTL: PASS | |
| M-ReducedMotion: PASS | |
| M-Zoom: PASS | |
| **Gate result** | **PENDING** |

If all rows pass: update VERIFICATION-LEDGER.md with new hash, update IMPLEMENTATION-STATUS.md Phase 2 → REGRESSION_VERIFIED, tag `phase2`, advance to Phase 3.

If any row fails: document failure, create targeted fix batch, increment to Gate Attempt 5.
