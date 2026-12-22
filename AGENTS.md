# AGENTS.md — Home Improvement Shopify Theme

## Project Summary
Original Shopify OS 2.0 theme ("Modern Industrial Editorial Commerce", Home & Improvement) targeting Theme Store standards. Not derived from Dawn/Horizon. Source of truth: workspace files (`docs/`, `.agents/`, code) > chat history.

## SESSION-START PROTOCOL
1. Read `AGENTS.md` and `docs/IMPLEMENTATION-STATUS.md` (current phase, NEXT TASK, open issues).
2. Run individually: `git -C r:\home-improvement-theme status`, `git log -5 --oneline`, `git diff --stat HEAD`.
3. Route specs via `docs/specs/SPEC-MAP.md`; check next unfinished task in `docs/specs/10-phased-roadmap.md`.
4. Continue without repeating completed work. After interruption, inspect actual files first.

## ENVIRONMENT
- Windows / PowerShell: never chain with `&&`; run commands individually.
- Search: `Select-String` or `findstr` (not `grep`). Validator: `shopify theme check` (CLI v3+).
- Never mark an env check unverified from a failed compound command; rerun individually.
- Long commands: never poll >2x; stop if RUNNING with no output >2 min; slow installs in a separate terminal.
- Screenshots: Antigravity browser subagent first; fallback `C:\Users\Ashirvad\AppData\Local\Temp\pup-qa` (never in theme files; log ADR).

## PHASE-START RECONCILIATION
Mandatory: re-read only source sections assigned by `docs/specs/COVERAGE-MAP.md` for that phase; add missing requirement IDs to specs before coding.

## BATCH PROTOCOL
(a) Write INTENT in `docs/IMPLEMENTATION-STATUS.md`. (b) One logical batch (~12 files max). (c) Validate: `shopify theme check`, Liquid/JSON, JS syntax, console. (d) Check integration (settings, tokens, locales, JS). (e) Visual QA at 360x800, 390x844, 430x932, 768x1024, 1024x768, 1440x900, 1920x1080 (no browser -> UNVERIFIED). (f) Real Shopify data tests. (g) Re-run `docs/QA-SMOKE.md`. (h) Update `docs/IMPLEMENTATION-STATUS.md` + ADRs. (i) Commit `phaseN/batch: summary`. (j) Report <=10 lines.

## DEFINITION OF DONE
Code written != complete. Ladder: `NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`.

## TOKEN & HONESTY RULES
- Never paste full source files; use search/ranged reads; read only relevant specs; do not re-audit working code; keep replies short.
- Never mark incomplete/unverified work complete, fabricate test/Lighthouse/browser results, or claim Theme Store approval.

## GIT & RULE AUTHORING
- Commit per batch/phase; preserve recoverable state before refactors; never overwrite blindly, force-push, or publish live.
- Rule frontmatter `globs` must be a single quoted string (never a YAML list).

## NON-NEGOTIABLES
- Native Shopify only (Liquid, OS 2.0, Ajax, Section Rendering); no headless/backend/paid apps.
- Shopify is truth for cart/price/availability (never browser storage). No fake data, controls, reviews, or scarcity.
- Customer strings via locale keys (`{{ 'key' | t }}`). Global settings -> CSS tokens (no hard-coded repeats).
- Web Components: lifecycle cleanup, `shopify:section:load/unload`, guarded `customElements.get()`.
- Progressive enhancement; respect `prefers-reduced-motion`; never delay LCP or purchase actions.
- No external CDNs, secrets, Admin credentials, or private cookies (use Customer Privacy API).
- Ask before new deps (licence + policy), global installs, or config changes. Original design only; preserve working code.

## REFERENCES
- Task routing: `docs/specs/SPEC-MAP.md`
- Open questions (Q1-Q5): `docs/ARCHITECTURE-DECISIONS.md` (name: Ironwood; eligibility; dev store: `theme-dev-frptbhox`; GSAP: native CSS/WAAPI default; no bundled photos).
