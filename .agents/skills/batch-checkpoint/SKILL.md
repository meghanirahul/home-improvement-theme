---
name: batch-checkpoint
description: "Complete a batch checkpoint: validate, test, update status, and commit."
---

# Batch Checkpoint Skill

Run these steps at the end of every implementation batch.

## Steps

1. **Validate:** Run `theme-check` — document any errors or warnings.
2. **Syntax check:** Verify all JSON files (templates, sections, config) are valid.
3. **JS check:** Confirm no syntax errors in `assets/*.js`.
4. **Console errors:** Check browser console (if dev server running) — mark UNVERIFIED if no browser.
5. **Integration check:** Confirm new components consume global settings tokens, locale keys, and follow JS lifecycle conventions.
6. **Regression:** Run flows in `docs/QA-SMOKE.md` relevant to the current phase.
7. **Visual check:** Take screenshots at required viewports (360px–1920px) — mark UNVERIFIED if no browser tool.
8. **Update status:** Edit `docs/IMPLEMENTATION-STATUS.md`:
   - Set status to the correct ladder step
   - List files created/modified
   - List tests run and results (actual results only — never fabricated)
   - Record unresolved issues
   - Write exact NEXT TASK
9. **Add ADRs** for any new architectural decisions made.
10. **Commit:** `git add -A && git commit -m "phaseN/batch: description"`
11. **Report** in ≤10 lines to the user.

## Status Ladder
`NOT_STARTED → IN_PROGRESS → CODE_WRITTEN → INTEGRATED → VISUALLY_VERIFIED → FUNCTIONALLY_VERIFIED → REGRESSION_VERIFIED (= DONE)`
