---
description: Run the full phase gate — validates all status ladder requirements before marking a phase DONE
---

# /gate — Phase Gate Workflow

Invoke the `phase-gate` skill.

## Steps

1. Read the current phase entry in `docs/specs/10-phased-roadmap.md` (deliverables and gate criteria).
2. Read `docs/QA-SMOKE.md` — confirm all phase flows are present and passing.

**CODE_WRITTEN check:**
3. Run `shopify theme check` — zero offenses required.
4. Run `npm run test:node` — zero failures required.

**INTEGRATED check:**
5. Confirm: CSS tokens consumed (grep for `var(--` in new CSS; grep for hard-coded colours/px values).
6. Confirm: locale keys used (grep for customer-facing strings not wrapped in `t` filter).
7. Confirm: editor lifecycle events handled in all new JS components.
8. Confirm: `customElements.get()` guards present.

**VISUALLY_VERIFIED check:**
9. Take screenshots at all 7 required viewports. Inspect per visual-qa skill checklist.
   - No browser tool → mark `UNVERIFIED(no browser — visual QA pending)`.

**FUNCTIONALLY_VERIFIED check:**
10. Run against real Shopify dev store data — verify the phase gate criteria from `10-phased-roadmap.md`.
    - No dev store → mark `UNVERIFIED(no dev store — functional testing pending)`.

**REGRESSION_VERIFIED check:**
11. Run `npm run test:e2e` and verify `docs/QA-SMOKE.md` flows. All critical non-negotiables must pass.

**DONE:**
12. Update `docs/IMPLEMENTATION-STATUS.md` — phase status = `REGRESSION_VERIFIED (= DONE)`.
13. Add new QA-SMOKE flows for this phase.
14. Commit: `git add -A && git commit -m "phaseN/gate: phase N complete"`.
