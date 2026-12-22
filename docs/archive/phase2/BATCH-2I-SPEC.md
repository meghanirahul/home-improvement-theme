# BATCH-2I-SPEC

Spec for Phase 2 Batch 2i fixes following gate attempt 5 = FAIL.

---

## Context

Gate attempt 5 owner run: 20 PASS, 1 SKIP (H14).
H6 PASS (LTR left=1479, RTL right=441, vw=1920).
H19 PASS (synthetic). L1 PASS.
D1 real editor: shopify:block:select/deselect fired on details[data-shopify-editor-block]
(accordion items block-1, block-2; detail {sectionId,blockId,load:false}).
No tab event seen. No post-RAF lines pasted.
FAIL reason: horizontal tabs in sections/dev-harness.liquid are static (not block-driven);
real-editor tab block select was never testable.

---

## STEP 1 READ-ONLY

Findings documented in docs/archive/phase2/gate-attempt-5.md.

---

## 2i.1 Gate attempt 5 evidence doc

Create docs/archive/phase2/gate-attempt-5.md. ASCII only. Contains:
- Owner run evidence (20 PASS, 1 SKIP, H6/H19/L1 PASS, D1 accordion events seen).
- Observed-vs-expected FAIL list (tab real-editor path missing; post-RAF lines missing).
- STEP 1 findings (tabs classification; init-apply check; pure helper presence; contract-attrs vacuous check).
- Known minor defects: 12a (dataset.toastType vs class-only; fix at Phase 3 housekeeping, NOT in 2i).
- Process violations (0c16db7 bundles 10.3/11.3/12a/12b; 1b3c768 bundles 13/A5; no history rewrite).
Commit alone.

---

## 2i.2 Pure helper: firstSelectedIndex

Add firstSelectedIndex(flags) -> index of first truthy flag, -1 if none, empty, or not an array.
Export from assets/core--ui-logic.js like existing helpers.
New tests/node/ui-logic-2i.test.mjs (node:test, >=5 cases: empty, none, one, several-returns-first, non-array).
One commit: helper + test together.
If STEP 1c found equivalent, skip and report file:line.

---

## 2i.3 Tabs init: apply data-block-selected

assets/component--tabs.js: on init, activate the tab whose panel has data-block-selected.
Use firstSelectedIndex. Keep existing shopify:block:select handler.
No attribute outside WEB-COMPONENTS.md contract. AbortController unchanged.
If already present: no commit, report file:line.

---

## 2i.4 Dev-harness: block-driven horizontal tabs

sections/dev-harness.liquid:
- Render horizontal tabs (buttons + panels) from section.blocks where block.type == 'tab'.
- Accordion loop uses block.type == 'item'. Two separate loops, no shared blocks.
- Declare block type 'tab' in schema (title: text, body: textarea), following 'item' convention.
- {{ block.shopify_attributes }} on tab PANEL only, never on button.
- Ids derive from block.id.
- Keep <ironwood-tabs> container, id, attributes exactly as-is; same markup contract as static version.
- First tab selected by default. Zero tab blocks = render nothing.
- Vertical/manual tabs and multi-open accordion stay static.

templates/page.ironwood-harness.json:
- Add 3 tab blocks + block_order entries; keep existing item blocks.

Commit alone.

---

## 2i.5 contract-attrs vacuous pass fix (conditional)

Only if STEP 1e confirms contract-attrs.test.mjs can pass with zero regex matches (vacuous):
Add per-file minimum-matches assertion with explicit zero-read allowlist.
List any skipped mismatch in this SPEC file.
Else no commit.

---

## 2i.6 Docs update

VERIFICATION-LEDGER.md (str_replace, ASCII):
- H6: PASS, owner-verified manual, verified-hash = HEAD at batch start.
- H19: PASS (harness, synthetic).
- D1: PARTIAL -- accordion real-editor events seen; tab path pending 2i.4.
- Mark STALE only rows whose files changed per git diff --name-only since verified hash.

IMPLEMENTATION-STATUS.md (str_replace, ASCII):
- Gate attempt 5 = FAIL.
- 2i CODE_WRITTEN / UNVERIFIED.
- NEXT TASK = gate attempt 6 owner evidence.
- Do NOT tag phase2.

Commit alone.

---

## Skipped mismatches (from 2i.5)

None recorded yet.

---

## FINAL checks

- node --test "tests/node/*.test.mjs" per-file counts (baseline 103 + new 2i tests).
- shopify theme check once; 0 offenses required.
- git status clean.
