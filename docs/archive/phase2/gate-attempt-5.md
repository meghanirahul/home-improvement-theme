# Gate Attempt 5 Evidence

**Date:** 2026-11-30
**HEAD at run:** 00e206f (before this session)
**Verdict:** FAIL

---

## Owner Run Results

- Total: 20 PASS, 1 SKIP (H14)
- H6 PASS: LTR left=1479, RTL right=441, vw=1920
- H19 PASS (synthetic dispatch)
- L1 PASS

---

## D1 Real-Editor Probe

shopify:block:select fired on details[data-shopify-editor-block]
- accordion block-1: detail {sectionId, blockId, load:false}
- accordion block-2: detail {sectionId, blockId, load:false}
- No tab event: horizontal tabs are static (block.type=='item' in both accordion and tabs loops; no 'tab' type declared in schema)
- No post-RAF lines pasted by owner

---

## Observed-vs-Expected FAIL List

1. Tab real-editor path missing: horizontal tabs rendered from section.blocks with block.type=='item' (same as accordion). Schema has no 'tab' type. No tab panel carries shopify_attributes for type='tab'. Real editor cannot fire on tab blocks.
2. Post-RAF lines (component reaction after 2 RAF): not pasted. Probe may not have executed or was not visible.

---

## STEP 1 Findings

### 1a Tabs classification

- sections/dev-harness.liquid:189-193: horizontal tab BUTTONS loop over section.blocks where block.type == 'item'
- sections/dev-harness.liquid:195-202: horizontal tab PANELS loop over section.blocks where block.type == 'item'
- sections/dev-harness.liquid:197: panels carry {{ block.shopify_attributes }} -- on the panel, correct placement
- sections/dev-harness.liquid:385-403 (schema): only block type 'item' declared; NO 'tab' type
- templates/page.ironwood-harness.json:10-22: blocks block-1 and block-2 have type 'item' (shared with accordion)
- Verdict: SCHEMA-BUG -- loop exists but block type 'tab' is undeclared in schema and absent from template JSON. Accordion and tabs consume the same 'item' blocks, so real-editor cannot distinguish which element to fire on.

### 1b Init-apply check

- assets/component--tabs.js: NO data-block-selected init-apply found. shopify:block:select handler at line 170-174 uses p.contains(e.target) but no init pass to check pre-upgrade data-block-selected attribute.
- assets/component--accordion.js:54-61: init-apply IS present -- finds preSelected via querySelectorAll and opens it.
- Conclusion: tabs missing init-apply; needs 2i.3.

### 1c Pure helper

- assets/core--ui-logic.js: no firstSelectedIndex or equivalent helper found. Only helpers found: itemsToClose (accordion), nextRovingIndex (tabs), clampQuantity, stepQuantity, createToastQueue, etc.
- 2i.2 required: add firstSelectedIndex.

### 1d 468eac5 and WEB-COMPONENTS.md Editor contract

- 468eac5: docs(2H-A): append ADDENDUM to docs/archive/phase2/BATCH-2H-SPEC.md -- 1 file changed, 31 insertions.
- git log -S"Editor contract" -- docs/WEB-COMPONENTS.md: no output (zero commits introduced that string).
- WEB-COMPONENTS.md has no "Editor contract" subsection. 2i.4 must add it or use existing doc.

### 1e contract-attrs vacuous pass

- Both tests assert deepEqual(mismatches, []). If extractJsAttrs returns empty set for all files, mismatches stays [] and test PASSES with zero matches checked.
- data-toast-type is in the ALLOWLIST (line 103) even though it is unset by the component, so the 12a mismatch is silently skipped.
- Verdict: VACUOUS PASS possible. 2i.5 required.

---

## Known Minor Defects

### 12a: dataset.toastType vs class-only

- assets/dev--harness.js:640: reads el.dataset.toastType (data-toast-type attribute)
- assets/component--toast.js:137: sets el.className = 'toast toast--${entry.type}' only; never sets data-toast-type
- H10 type column always prints '?' because the attribute is never written
- Fix deferred to Phase 3 housekeeping, NOT in 2i (per spec)

---

## Process Violations (no history rewrite)

- 0c16db7 bundles items 10.3 + 11.3 + 12a + 12b in one commit (should have been 4 commits)
- 1b3c768 bundles items 13 + A5 in one commit (should have been 2 commits)
- Recorded here; no rebase will be done.
