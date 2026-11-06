---
name: session-resume
description: "Resume a development session by reading status files, git state, and identifying the next task."
---

# Session Resume Skill

Follow these steps in order when starting a new session.

## Steps

1. Read `AGENTS.md` (always-on protocol — defines rules and non-negotiables).
2. Read `docs/IMPLEMENTATION-STATUS.md` — identify current phase, NEXT TASK, and open issues.
3. Run `git status`, `git log -5 --oneline`, `git diff --stat HEAD` to inspect actual project state.
4. Read `docs/specs/SPEC-MAP.md` to identify which spec files are relevant to the next task.
5. Read only the spec files identified by SPEC-MAP for the next task (not all specs).
6. Read the phase entry in `docs/specs/10-phased-roadmap.md` for the current phase gate.
7. Identify the next unfinished task. If status says INTERRUPTED, inspect actual files — do not trust the last summary.
8. Write batch INTENT in `docs/IMPLEMENTATION-STATUS.md` before touching any source files.
9. Begin implementation.

## Key Files
- `AGENTS.md` — session protocol, non-negotiables
- `docs/IMPLEMENTATION-STATUS.md` — phase table, next task, open issues
- `docs/specs/SPEC-MAP.md` — task → spec routing
- `docs/specs/10-phased-roadmap.md` — phase gates and governance
- `docs/QA-SMOKE.md` — regression checklist
