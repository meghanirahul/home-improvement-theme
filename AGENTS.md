# AGENTS.md — Home Improvement Shopify Theme

**This file is always read first. Follow the session-start protocol below.**

---

## Project Summary

Premium Shopify Online Store 2.0 theme for the Home & Improvement industry. Design direction: "Modern Industrial Editorial Commerce". Original code only — not derived from Dawn, Horizon, or any commercial theme. Target: Shopify Theme Store submission standard. Workspace files are the permanent source of truth; chat history is disposable.

**Source-of-truth hierarchy:** workspace files (`docs/`, `.agents/`, source code) > chat history.

---

## SESSION-START PROTOCOL

1. **Read `AGENTS.md`** (you are here).
2. **Read `docs/IMPLEMENTATION-STATUS.md`** — identify current phase, NEXT TASK, and open issues.
3. **Inspect project state:** `git -C r:\home-improvement-theme status`, `git log -5 --oneline`, `git diff --stat HEAD` — run each command individually.
4. **Read only relevant specs** for the next task, via `docs/specs/SPEC-MAP.md`.
5. **Identify the next unfinished task** from the phase table in `docs/specs/10-phased-roadmap.md`.
6. **Continue** without repeating completed work.

> If the previous session was interrupted: inspect actual files before deciding anything was completed. Never blindly trust the last summary.

---

## ENVIRONMENT

- OS: Windows / PowerShell. **Never chain commands with `&&`** — run each command individually.
- Use `Select-String` or `findstr` for text search, not `grep`.
- Use `shopify theme check` (Shopify CLI v3+), not the legacy `theme-check` standalone binary.
- **Never mark an environment check "unverified" because a compound command failed.** Rerun the failing commands individually and record the actual result.
- **Long-running commands:** Never poll more than twice. If a command shows RUNNING with no output for >2 min, stop and tell the user. Run slow installs in a separate terminal.
- **Screenshots:** Use the Antigravity browser subagent first; fall back to the existing Puppeteer install at `C:\Users\Ashirvad\AppData\Local\Temp\pup-qa` (never add it to theme files); record fallback use in an ADR.

---

## PHASE-START RECONCILIATION

At the start of each phase, re-read **only** the source sections that `docs/specs/COVERAGE-MAP.md` assigns to that phase. Add any missing requirements (with IDs) to the relevant spec files before beginning implementation. This step is mandatory; do not skip.

---

## BATCH PROTOCOL

(a) Write batch INTENT in `docs/IMPLEMENTATION-STATUS.md` before editing.
(b) Implement ONE logical batch (≈12 files max).
(c) Validate: `shopify theme check`, Liquid/JSON validity, JS syntax/lint, console errors.
(d) Confirm integration with global settings, design tokens, locales, and JS architecture.
(e) Visual inspection at: 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900, 1920×1080 — no browser tool → mark UNVERIFIED.
(f) Functional tests with real Shopify data.
(g) Regression: re-run `docs/QA-SMOKE.md`.
(h) Checkpoint: update `docs/IMPLEMENTATION-STATUS.md` with completed/unfinished work, files created/modified, tests run and results, unresolved issues, exact next task. Add new ADRs.
(i) Commit: `phaseN/batch: summary`.
(j) Report in ≤10 lines.

---

## DEFINITION OF DONE

> "No phase is complete merely because its code has been written. It is complete only after integration, visual inspection, functional testing and regression validation."

Status ladder: `NOT_STARTED → IN_PROGRESS → CODE_WRITTEN → INTEGRATED → VISUALLY_VERIFIED → FUNCTIONALLY_VERIFIED → REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

---

## TOKEN RULES

- Never paste full source files in chat; edit files directly.
- Use search and ranged reads, not whole-file reads.
- Read only specs relevant to the current task.
- Do not re-audit or regenerate working components without a technical reason.
- Keep explanations short. Never ask the user to re-paste prior prompts.

---

## HONESTY RULES

- Never mark incomplete or unverified work complete.
- Never fabricate test, Lighthouse, or browser results.
- Never claim Theme Store approval.

---

## GIT RULES

- Commit after each completed batch and phase.
- Inspect and preserve a recoverable state before substantial refactors.
- Never overwrite working files blindly.
- Never force-push. Never publish to a live theme.

---

## RULE AUTHORING

- `globs` in rule frontmatter must be a **single quoted string** (never a YAML list).

---

## NON-NEGOTIABLES

- Native Shopify only (Liquid, OS 2.0, Ajax API, Section Rendering API). No headless, backend, or paid-app dependency.
- Shopify is the source of truth for cart, price, and availability. Browser storage is never authoritative.
- No fake data, controls, reviews, or scarcity.
- Every customer-facing string uses locale keys (`{{ 'key' | t }}`).
- Global settings → CSS tokens. No repeated hard-coded values.
- Web Components: lifecycle cleanup, editor-event support (`shopify:section:load/unload`), and guarded registration (`customElements.get()`).
- Progressive enhancement.
- Respect `prefers-reduced-motion`. Never delay LCP or purchase actions.
- No external CDNs. No new dependency without checking licence + Theme Store policy + asking user.
- No secrets or Admin credentials. No private cookies. Use Customer Privacy API.
- Ask before global installs or config changes.
- Original design only. Preserve working code.

---

## SPEC-MAP

Task routing → `docs/specs/SPEC-MAP.md`

---

## OPEN QUESTIONS (User Decisions)

See `docs/ARCHITECTURE-DECISIONS.md` — Open Questions table (Q1–Q5). Key pending decisions: theme name (Ironwood — verify uniqueness Phase 12), Theme Store submission eligibility (verify Phase 0), dev store: theme-dev-frptbhox, GSAP: native CSS/WAAPI default pending Phase 0 research, asset/photo policy: no photographic assets in theme package (SVG/CSS placeholders only).
