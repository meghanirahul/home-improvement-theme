# BATCH VERIFY - prove what is built (base: 91837c7 or later main)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- EDITABLE: scripts/, tests/, docs/, package.json, package-lock.json, and any theme file only to fix a
  failure that this batch proves (not templates/index.json).
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json,
  templates/index.json. Never push or pull. Never store or print the store password.
- No new features. No Lighthouse runs. One commit per item; tick the box in that commit.

## Stage 0 - Lighthouse script (on demand; it currently fails on Windows)
- [x] L02 With shell:true the "&" in the preview URL splits the command, so the output flags are lost.
      Start the installed Lighthouse CLI with process.execPath and shell:false. Pin lighthouse in
      devDependencies (no npx download per run). Unit test: the argument list keeps the full URL.
- [x] L03 Measure the real page every time: pass the storefront cookies from the logged-in context to
      Lighthouse (temp extra-headers file, deleted afterwards), and fail a run whose final URL is
      /password or whose theme id differs. Test with a fake report object.
- [x] L04 Defaults: home, collection, product (the three Shopify measures). --quick = phone, one run.
      Print the number of runs before starting and the time taken per run.

## Stage 1 - Close verification gaps
- [x] M02 Option matrix: wait until each QA template is really served before asserting; a fallback to
      the default template is a FAIL. Re-run all templates; report PASS, FAIL, NA.
- [ ] A01 Audit claims: take 40 requirements marked BUILT, customer-facing first. Prove each by behaviour
      (e2e or logic test), not by a file existing. Downgrade what fails, then fix it. List all 40.
- [ ] S01 Shopper journeys at 390 and 1440, each step asserted and screenshotted: home, menu,
      collection, filter, quick view, add, cart, checkout button (do not enter); search, product,
      variant, subscription option, add; project guide add all; quick order list.
- [ ] D01 Review pack in tests/e2e/shots/review-pack/: at most 12 JPG images under 1500px wide (home,
      collection, product, cart, menu, search, quick view, filters, project guide; phone and desktop),
      for the owner to upload to the planning chat. Update PROJECT-HANDOFF (test baseline, open items).

## Rules and final report
- STEP 0 per AGENTS.md; node tests once = BASELINE. Failing check first. Never weaken an assertion.
- Gate per stage: node 0 fail, theme check 0 offenses, e2e pass (I keep theme dev running).
- Report <= 10 lines. git status clean. Do not push.
