---
description: Resume a development session from the correct phase and task
---

# /resume — Session Resume Workflow

Invoke the `session-resume` skill.

## Steps

1. Read `AGENTS.md` — identify non-negotiables and session-start protocol.
2. Read `docs/IMPLEMENTATION-STATUS.md` — identify current phase, next task, open issues.
3. Run:
   ```
   git status
   git log -5 --oneline
   git diff --stat HEAD
   ```
4. Open `docs/specs/SPEC-MAP.md`. Identify which spec files apply to the next task.
5. Read only the relevant spec files (use ranged reads, not full reads).
6. Read the phase gate entry in `docs/specs/10-phased-roadmap.md` for the current phase.
7. If the previous session was interrupted, grep for actual files before trusting any summary.
8. Write batch INTENT to `docs/IMPLEMENTATION-STATUS.md`.
9. Begin implementation.
