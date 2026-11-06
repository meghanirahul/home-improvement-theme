---
description: Complete a batch checkpoint — validate, test, update status, and commit
---

# /checkpoint — Batch Checkpoint Workflow

Invoke the `batch-checkpoint` skill.

## Steps

// turbo-all
1. Run `theme-check` in the project root. Record: pass/fail and warning count.
2. Validate all modified JSON files (templates, sections, config) for syntax.
3. Check JS files: `node --check assets/*.js` (or equivalent).
4. If a dev server is running, open browser console and confirm zero errors. Otherwise mark UNVERIFIED.
5. Check integration: CSS tokens consumed (no hard-coded values), locale keys present, editor lifecycle events handled.
6. Re-run all `docs/QA-SMOKE.md` flows applicable to the current phase.
7. Take screenshots at required viewports (360px–1920px). Mark UNVERIFIED if no browser tool.
8. Update `docs/IMPLEMENTATION-STATUS.md`:
   - Phase status (use correct ladder step)
   - Files created/modified
   - Tests run and results (actual only)
   - Unresolved issues
   - Exact NEXT TASK
9. Add any new ADRs to `docs/ARCHITECTURE-DECISIONS.md`.
10. Commit: `git add -A && git commit -m "phaseN/batch: description"`
11. Report to user in ≤10 lines.
