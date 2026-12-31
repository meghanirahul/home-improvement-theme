# BATCH NEXT - cleanup, originality, visual review, release pack (base: c76ce5d or later)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- EDITABLE: theme folders, config/settings_schema.json, tests/, docs/, .agents/, AGENTS.md, scripts/,
  release/, package.json, package-lock.json, .gitignore, .shopifyignore, .theme-check.yml.
- You MAY delete the files named in Stage 0 (git history keeps them).
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json.
  Keep my values in templates/index.json as they are. Never push or pull.
- Owner-verified (manual), record in the ledger: home page content, Hindi and Arabic wording,
  subscriptions with the Shopify Subscriptions app.

## 1. Rules
- STEP 0: git status, log, stash list; node tests once per file = BASELINE (expect 475).
- One commit per item; tick its box in this file in that commit; on resume start at the first unticked.
- Before deleting anything, paste the search showing no reference outside the files being deleted.
  If something still uses it, keep it and say why.
- Behaviour changes need a failing test first. Do not stop to ask; mark [BLOCKED: reason] and continue.
- E2E runs against http://127.0.0.1:9292 (I keep shopify theme dev running; never start it).
- Never submit real forms against the store, never go into checkout.
- After each stage: node tests 0 fail, shopify theme check 0 offenses, all e2e suites pass.
- Never claim success without pasted output.

## Stage 0 - Remove what is no longer needed
- [x] C01 Dev harness: sections/dev-harness.liquid, templates/page.ironwood-harness.json,
      assets/dev--harness.js, assets/dev--harness.css, assets/dev--instrument.js,
      assets/dev--listener-logic.js, tests/node/dev-listener-logic.test.mjs. Update tests that name
      them; schema-lint debt must reach 0.
- [x] C02 Components used only by the harness: component--toast, component--tabs,
      component--loading-indicator (js and css), component--media.css, plus their contract entries.
      (Kept component--media.css: referenced by tests/node/r13-focal-points.test.mjs and matches snippets/responsive-image.liquid classes.)
- [x] C03 Leftovers: sections/main-index.liquid, its placeholder_text key, hello_world.* locale keys.
- [x] C04 Other unused locale keys (about 39 found by literal search). Check each for keys built at
      runtime. Keep en, hi and ar in parity. Add a test that fails on unused keys (explicit allowlist).
- [x] C05 Settings that do nothing: card_image_ratio, card_show_vendor, animations_enabled,
      product_image_ratio, product_show_vendor, and their schema strings. Add a test that every theme,
      section and block setting id is read somewhere; fix what it finds.
- [x] C06 Old docs: docs/archive/, docs/qa-evidence/phase1, phase2, phase3, gate-attempt-9.md,
      BATCH-3A-SPEC.md, BATCH-4-PLAN.md, BATCH-MEGA.md. KEEP docs/source, docs/specs, ADRs, design,
      palette, UX, architecture docs, status, ledger, MEGA-REPORT. Update DOCS-MANIFEST and
      REMOVE-BEFORE-RELEASE; rewrite QA-SMOKE as a one-page list of test commands.
- [x] C07 Agent files (AGENTS.md, .agents/rules, skills, workflows): remove harness and old gate
      references, point to the e2e suites, keep always-on rules within their size cap.

## Stage 1 - Original code (see R20 in MEGA-REPORT; only Skeleton v1.0.0 or original code is allowed)
- [x] O01 Rewrite meta-tags.liquid from the requirements (title, description, canonical, Open Graph,
      Twitter, product and article data). Tests keep behaviour.
- [x] O02 Rewrite retained parts of layout/password.liquid, theme.liquid, gift_card.liquid.
- [x] O03 Rewrite retained rules in critical.css, base.css, css-variables.liquid on your own tokens.
- [x] O04 Rewrite retained structure in settings_schema.json and the English locale files. Setting ids
      do not change.
- [x] O05 Repeat the overlap report against e612f21 and explain every line that remains.

## Stage 2 - Visual review
- [x] V01 E2E screenshot suite at 390 and 1440: every template, plus quick view, search, filter drawer,
      cart drawer, mega menu, mobile menu, empty cart, no results, 404. Fail if an image is not
      written. Build tests/e2e/shots/index.html as a contact sheet.
- [x] V02 Open every screenshot and review it against docs/DESIGN-BRIEF.md: spacing, alignment,
      hierarchy, large blank areas, clipped text, image crops, button consistency. Fix, retake, and
      list each problem with its before and after file names.

## Stage 3 - Release readiness
- [x] P01 scripts/package-theme.mjs builds dist/ironwood.zip (gitignored) from theme folders only. On
      the COPY: home template from release/templates/ with no store resources, header menu main-menu
      without test promos, settings preset Foundry. Fail on shopify:// URLs, BOMs, dev markers or
      store handles. Run theme check on the unpacked copy.
- [x] P02 theme_info version 1.0.0 and release notes; list documentation and support URLs I must supply.
- [x] P03 Merchant documentation in docs/merchant/: setup, every section and setting, metafields for
      specifications and calculator, FAQ, support policy. Match the editor labels exactly.
- [ ] P04 Plural forms: count strings become plural objects in every locale, including all Arabic forms.
- [ ] P05 Cross-browser: run e2e in Firefox and WebKit (npx playwright install firefox webkit); fix
      failures. If the download fails, mark BLOCKED.
- [ ] P06 docs/DEMO-CONTENT.md: the products, collections, pages and photographs a demo store needs,
      with image sizes. No invented claims or reviews.

## Final report (<= 20 lines)
Ticked and BLOCKED items; files deleted (count and size); node total vs BASELINE; e2e totals; theme
check; debt totals; what I must check myself. git status clean. Do not push.
