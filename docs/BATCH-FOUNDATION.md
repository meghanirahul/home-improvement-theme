# BATCH FOUNDATION - rules, shared memory, theme editor, color schemes, requirement gaps (base: 59ceee0+)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- EDITABLE: theme folders (not templates/index.json), config/settings_schema.json, assets/, layout/,
  tests/, docs/, scripts/, package.json, AGENTS.md (must not grow), .agents/.
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json,
  templates/index.json. Never push or pull. Never store or print the store password.
- The ~12-file batch limit is waived for this batch. One commit per item.
- LIGHTHOUSE IS ON DEMAND ONLY: never run it in this batch or in any gate.

## 1. Rules
- STEP 0 per AGENTS.md, then node tests once per file = BASELINE (expect 520).
- Tick each box in that item's commit; resume at the first unticked box; mark [BLOCKED: reason].
- Failing check first for behaviour changes. Never weaken an assertion. Never claim without output.
- Defaults keep today's look. Original code. No app-like features, no invented content.
- Stage gate: node 0 fail, theme check 0 offenses, e2e pass (I keep theme dev running).

## Stage 0 - One set of rules and one memory
- [x] F01 Fix rule conflicts: 00-bootstrap forbids a browser unless the batch says BROWSER, while
      AGENTS.md requires e2e every batch (headless scripts from the terminal are allowed; the IDE
      browser stays off); design lock says ADR-001..016 (use the current range); performance rules call
      store benchmarks unverified (minimum average: performance 60, accessibility 90; internal 80, 95);
      add "Lighthouse only when the owner asks" and "update PROJECT-HANDOFF at the end of every batch".
      Stay within the size caps.
- [x] F02 docs/PROJECT-HANDOFF.md, at most 6 KB, for any new planning chat: roles (planner in chat is
      theme architect and owner's advisor; you are the builder), reply habits (short, audit the report
      first, evidence before claims, end with Done and Next), guarded files, store theme-dev-frptbhox
      and GitHub-synced theme 182271410369, current state, open items, how to verify, next step.
- [x] F03 Bring IMPLEMENTATION-STATUS (<= 4 KB) and VERIFICATION-LEDGER (<= 9.5 KB) up to date for the
      GALLERY, MOBILE, LAUNCH and SECTIONS batches.
- [ ] F04 Reconcile per AGENTS.md: docs/qa-evidence/REQUIREMENTS-STATUS.md lists every requirement id in
      docs/specs as BUILT (file or test), PARTIAL, MISSING or NOT ALLOWED (reason).

## Stage 1 - On-demand Lighthouse
- [ ] L01 scripts/lighthouse.mjs, never called by tests: measure the real preview (synced theme, preview
      bar off), not the dev proxy. Password from env STORE_PASSWORD; log in once in a persistent Edge
      profile in a temp folder, reuse it with storage reset disabled, confirm Shopify.theme.id before
      measuring. Flags --page, --device, --runs (default: 3, median). Write docs/qa-evidence/
      LIGHTHOUSE.md, delete the profile after. Node test for the median and argument parsing.

## Stage 2 - Theme editor
- [ ] E01 Every section and component handles section load, unload, reorder, select, deselect and block
      select and deselect: a selected slide, tab, question, hotspot or step is shown; autoplay and
      motion pause; no duplicate listeners after reloads.
- [ ] E02 E2E that simulates design mode and those events, including replacing section HTML twice.
- [ ] E03 Static test: every block outputs shopify_attributes, every addable section has a preset with
      placeholders and renders with no settings chosen.

## Stage 3 - Seven color schemes (requirements DSN-010 to DSN-012)
- [ ] C01 Replace the four section colors with seven: light editorial, dark premium, product discovery,
      promotional, technical, interactive shopping, footer and navigation. Derive them from existing
      palette tokens so presets still apply; optional background and text overrides per scheme in theme
      settings. Saved values of the old options keep their look.
- [ ] C02 Contrast test for every scheme in every preset; add the schemes to the option matrix.

## Stage 4 - Requirement gaps
- [ ] G01 Build every MISSING or PARTIAL requirement from F04 that is theme-only and allowed, one commit
      per id, most customer-facing first. Update REQUIREMENTS-STATUS as you go.

## Stage 5 - Design review
- [ ] V01 Contact sheets of every template and section at 360, 390, 430, 768, 1024, 1440 and 1920 wide.
      Open each one; fix large empty areas, crowding, clipped text, weak hierarchy and repeated layouts.
      List each fix with before and after image names.

## Final report (<= 10 lines, as AGENTS.md says)
Ticked and BLOCKED; node vs BASELINE; e2e totals; theme check; requirements BUILT, PARTIAL, MISSING, NOT
ALLOWED; PROJECT-HANDOFF updated. git status clean. Do not push.
