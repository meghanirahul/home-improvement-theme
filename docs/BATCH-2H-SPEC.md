# BATCH-2H-SPEC

Spec for Phase 2 Batch 2h fix work following gate attempt 4 = FAIL.

---

## Facts

H6 left=749 and right=1171 are one rect, 422px wide, centred at 960 (earlier 376px before 64c4970): CSS edits load, side positioning is not applied. Three H6 failures so far: NO edit until 10.0 gives file:line evidence. Contract source = docs/WEB-COMPONENTS.md (drawer inherits dialog). Harness deviates -> fix harness; component deviates -> fix component; docs ambiguous -> report and skip. Pure-logic-first: any decision a fix changes that can be a pure function goes in assets/core--ui-logic.js with a node test BEFORE the DOM edit.

---

## 10.0 H6 DIAGNOSE (static, no edits; one line each with file:line)

a) harness markup for drawer-end in sections/dev-harness.liquid: element tag, attributes (side vs data-side), dialog child present?, class names.
b) component--drawer.js: attribute(s) read for side; what it reflects/sets on the element or dialog; which element gets showModal.
c) component--drawer.css + component--dialog.css + base.css + critical.css: every selector touching dialog margin/inset/inline-size/max-size/translate and the panel. State per selector whether it MATCHES the harness markup. Check any dialog or * margin/size rule and any @layer ordering that could override.
d) Verdict naming the exact missing/mismatched link.

---

## 10.1 H6 runtime detail (dev; one commit)

Row detail also = drawer open-tag attributes, dialog computed {position, inset-inline-start, inset-inline-end, margin-inline, inline-size, max-inline-size, transform, translate}, panel computed {inline-size, transform, translate}, and for each selector in component--drawer.css (document.styleSheets, same-origin) dialog.matches(sel)||panel.matches(sel). Keep detail compact; full object in IronwoodHarness.lastProbe and printed into the results box.

---

## 10.2 H6 fix by the 10.0 verdict only (own commit, minimal diff)

Selector mismatch -> align CSS to the documented contract, not the harness, unless the docs say otherwise. Side-resolution logic -> pure helper + node test first.

---

## 10.3 Static contract test (one commit)

tests/node/contract-attrs.test.mjs. Every attribute name read via getAttribute/hasAttribute/dataset in assets/component--*.js appears in docs/WEB-COMPONENTS.md; every attribute-selector name in assets/component--*.css appears in the matching component JS or docs. Allowlist native/ARIA names (aria-*, role, open, hidden, disabled, type, id, class, data-state). Report all mismatches; fix only those proven by 10.0, list the rest.

---

## 11.0 BLOCK-SELECT DIAGNOSE (static, no edits; one line each with file:line)

a) sections/dev-harness.liquid: is every accordion item and horizontal-tab tab/panel rendered from section.blocks; is {{ block.shopify_attributes }} output, and on which element each (details? tab button? panel?); are vertical tabs hard-coded; does the schema declare blocks type item.
b) core--editor.js: raw Shopify events listened, any Shopify.designMode guard, how the block is resolved (JSON in data-shopify-editor-block on event.target or closest), what is forwarded (event name + detail). Real contract: shopify:block:select bubbles from the element carrying the block's shopify_attributes; detail.load=true when the section was just re-rendered.
c) component--accordion.js and component--tabs.js: which event they subscribe to, how block -> item/tab mapping works, behaviour on select/deselect (single-open siblings close, deselect restores), any designMode guard. What if select arrives before upgrade?
d) H19: does it dispatch the RAW shopify:block:select (bubbles) on an element carrying data-shopify-editor-block JSON {"id","type"}, or call forwarded events/APIs directly? Verdict: HARNESS-WEAK or OK.
e) Is core--editor.js actually loaded on the harness page (theme.js import chain vs layout)? Evidence line.
f) Verdict per link: liquid attribute -> raw event -> editor bridge -> component handler. Name the first broken link.

---

## 11.1 Design-mode probe (dev only; REMOVE-BEFORE-RELEASE; one commit)

Classic script (extend dev--instrument.js) adds capture-phase listeners via the NATIVE addEventListener (uncounted, so L1 is unaffected) for shopify:block:select/deselect and shopify:section:load/unload/reorder. Renders into <pre id="design-mode-probe"> in the harness: Shopify.designMode; count of [data-shopify-editor-block] elements by tag; per raw event: type, target tag.class, target data-shopify-editor-block value, detail JSON; then after 2 RAF the component reaction: open accordion item ids and aria-selected tab index per group. Mark approximate.

---

## 11.2 Fix by the first broken link (one commit per link; minimal diff)

Add {{ block.shopify_attributes }} on the element the component maps from; make the bridge accept the real event shape; handle detail.load (apply after upgrade); accordion opens the selected item and closes siblings when data-single-open; deselect restores previous state; tabs activate the selected tab. Pure block-attribute parsing -> pure helper + node test first. Do not rewrite vertical tabs unless the contract needs it; report if they stay hard-coded.

---

## 11.3 If H19 was HARNESS-WEAK

Rewrite it to dispatch the raw event as in 11.0d and assert reaction. Docs: WEB-COMPONENTS.md "Editor contract" subsection (required shopify_attributes placement per component, events, designMode behaviour).

---

## 12 Minor harness fixes (dev; one commit)

a) H10: always dismiss all toasts in finally; read the toast type from the real attribute/class (no ?); H11/H12 must show no dirty precondition.
b) H14: SKIP reason text "privacy API absent in dev; mocked consent states covered by tests/node/core-privacy.test.mjs".

---

## 13 LEDGER + STATUS (docs; one commit)

Update docs/qa-evidence/VERIFICATION-LEDGER.md: rows PASSED in gate-attempt-4 = verified at that evidence's commit unless their files changed since (staleness command); H6 and H19 STALE; add D1 "real-editor block select (probe)"; H14 = SKIP accepted, covered by node core-privacy; M-DrawerRTL = covered by H6; M-ReducedMotion and M-Zoom = UNVERIFIED(deferred to Phase 10/11), also listed in IMPLEMENTATION-STATUS under Phase 10 checklist. Gate attempt 5 logic: tag phase2 only if all run() rows PASS (SKIP only with documented reason), the owner's real-editor probe shows accordion open + horizontal tab activation, node tests + theme check clean, git clean, deferred rows listed. No other rule softened.

---

## FINAL

node --test "tests/node/*.test.mjs" (per-file counts; baseline 101 + new) + shopify theme check once. Status: Phase 2 gate attempt 4 = FAIL (H6, editor block select); fixes CODE_WRITTEN, UNVERIFIED; do NOT tag phase2; NEXT TASK = owner hard-reloads + Run, clicks one accordion block and one tab block in the Theme Editor, pastes results box + design-mode-probe, then gate attempt 5.

---

## ADDENDUM 2H-A

### A1 H6 (verdict stays "hypothesis" until the owner's probe)

- 10.1 probe: also dump dialog computed {display, justify-content, align-items} and panel computed {margin-inline-start, margin-inline-end, align-self, position, translate}, plus the matched-selector list. Print the full object into the results box and IronwoodHarness.lastProbe.
- 10.2 fix must NOT depend on specificity ties, source order or CSS nesting:
  * Flatten the drawer per-side rules to flat selectors `ironwood-drawer[data-side="end"] dialog[open]` (and start/bottom), so specificity >= the `ironwood-dialog dialog[open]` rule regardless of load order. Add a CSS comment naming the reason.
  * Do not rely on justify-content alone. Panel: end -> `margin-inline-start:auto; margin-inline-end:0`; start -> mirror; bottom -> `margin-block-start:auto`. Reset any `margin:auto` inherited from the dialog panel rules (auto margins override justify-content).
  * Keep the dialog full-width flex container (UA dialog overflow:auto would scroll if the dialog shrank to the panel) and keep the translate slide. Do not touch the H6 thresholds.
- If the owner's next probe still shows a centred panel: STOP. Do not edit CSS again without probe values.

### A2 Block select (first broken link = Liquid)

- 11.2: in sections/dev-harness.liquid render the first (single-open) accordion items and the horizontal-tabs tabs + panels from `section.blocks` (type item; title/body). If there are no blocks, render nothing for those groups (no fake content). Output `{{ block.shopify_attributes }}` on the accordion `<details>` and on the tab PANEL element only; the tab button gets none (one element per block carries it). The multi-open accordion and vertical/manual tabs may stay static; report that they do.
- Real event contract: `shopify:block:select` bubbles from the element carrying shopify_attributes; detail {blockId, sectionId, load}. Components use e.target (accordion: closest details; tabs: closest panel -> index). Do not require detail.
- Select-before-upgrade / detail.load: on init, if a descendant carries `data-block-selected` (set by core--editor.js), apply it (accordion opens that item; tabs activate that panel). Check that the bridge sets the attribute on load:true selects and removes it on deselect; fix only if not. Accordion deselect restores prior state; tabs have no deselect.

### A3 11.1 probe persistence

The probe log lives in window.IronwoodProbeLog (array). The classic script is double-install-guarded, but the renderer re-binds `<pre id="design-mode-probe">` and rewrites it from the log on shopify:section:load, so a section reload does not wipe it. Place the pre OUTSIDE #harness-components. Use native addEventListener for the probe (uncounted).

### A4 11.3 H19

Dispatch the RAW bubbling `shopify:block:select` with detail {blockId, sectionId, load:false}, then again with load:true, from the Liquid-rendered element. The fixture adds `data-shopify-editor-block` JSON {"id","type"} itself (design-mode attributes do not render on the storefront). Assert accordion open + sibling closed + deselect restore, and tab activation. Add H19c: an accordion fixture whose descendant has data-block-selected before upgrade ends up open after upgrade.

### A5 Status correction

Record in IMPLEMENTATION-STATUS that the 2d requirement "blocks feed accordion/tabs with shopify_attributes" was claimed DONE but not implemented, and that H19 was HARNESS-WEAK. Docs ASCII only; edit with str_replace/create_file.
