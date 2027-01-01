# BATCH LAUNCH - fixes, Theme Store compliance, quality, release pack (base: daece90 or later main)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- EDITABLE: layout/, sections/*.liquid, snippets/, assets/ (vendor bytes unchanged), templates/ (not
  index.json), locales/, config/settings_schema.json, tests/, docs/, scripts/, release/, package.json,
  .agents/rules/component-contract.md.
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json,
  templates/index.json. Never push or pull.
- Launch with ONE preset named "Ironwood" (today's Foundry values). Workshop and Slate stay in the repo
  for later and are removed from the release zip only.
- Reverses two earlier decisions: the account icon stays in the phone header, and product titles are
  never truncated.
- Never weaken or delete an existing assertion to make a test pass. If a test blocks an item, report it.

## 1. Rules
- STEP 0: git status, log, stash list; node tests once per file = BASELINE (expect 513).
- One commit per item; tick its box in that commit; resume at the first unticked box.
- Failing check first, paste FAIL, then PASS. E2E on http://127.0.0.1:9292 (I keep theme dev running).
- Never submit real forms or enter checkout. Mark [BLOCKED: reason] and continue.
- After each stage: node 0 fail, theme check 0 offenses, e2e pass at 390 and 1440.

## Stage 0 - Must fix
- [x] L01 Show shopify-account in the phone header (menu left, logo center; search, account, cart right;
      fits 320px). Restore the r16 assertion that forbids hiding it.
- [x] L02 Remove line clamping from product titles on cards, collection, search and recommendations.
      Keep price and button rows aligned with grid layout. Test very long titles.
- [x] L03 Footer panels close once at load, so after a phone rotates (390 to 844) the links vanish.
      Follow matchMedia changes and theme editor section loads. E2E resizes both ways.
- [x] L04 snippets/product-gallery.liquid hard-codes https for the model viewer stylesheet. Use a
      protocol-relative URL; static test forbids hard-coded http(s) asset URLs.
- [x] L05 Older e2e suites use the first quick view trigger even when hidden. Select the visible one and
      run every suite at both widths.

## Stage 1 - Compliance (Shopify Theme Store requirements)
- [x] C01 docs/qa-evidence/COMPLIANCE.md: one row per check, PASS, FAIL or OWNER, with evidence. Cover:
      no designer or affiliate links; every product, collection, collection list, cart, blog, article,
      search, 404, gift card and password page data point; required templates; Custom Liquid section and
      blocks; app blocks; social icons with empty placeholders; Open Graph and Twitter tags; favicon,
      theme_info, link_list defaults; lang attribute; routes object; payment icons; no minified
      first-party files; SEO tags and structured data; no robots.txt.liquid; no config/markets.json.
      Fix every FAIL in this item.
- [x] C02 Valid HTML: run html-validate on every template rendered by the dev server. Fix errors,
      duplicate ids and labels without matching ids. Focus order matches DOM order.
- [ ] C03 Editor wording: sentence case, American English, no "&", no questions; "heading" not "title",
      "button label", "slideshow", "home page", "signup", "social media", "main menu", "footer menu".
      Merchant docs use the same words.
- [ ] C04 Every background color setting has a foreground setting; contrast 4.5:1 for text and 3:1 for
      large text and controls; h1 to h6 visibly different; heading and body fonts load bold, italic and
      bold italic with font_modify.

## Stage 2 - Quality
- [ ] P01 Lighthouse (Edge) on home, collection and product, mobile and desktop, three runs each, median
      reported. Fix the largest costs (JS and CSS loaded per page, LCP, fonts). Targets: performance 80,
      accessibility 95. Dev server numbers are indicative only; say so.
- [ ] P02 Security: list every innerHTML and insertAdjacentHTML use with its source; only same-origin
      section HTML or escaped text. No eval, no secrets, no customer data in storage.
- [ ] P03 Failure mode: block the vendor files and then all theme JS in e2e. Customers can still browse,
      choose a variant, add to cart and reach checkout.

## Stage 3 - Release pack
- [ ] R01 package-theme: zip holds one preset "Ironwood", generic templates and section groups, no store
      resources or shopify:// URLs, no dev files, version 1.0.0. Theme check the unpacked copy.
- [ ] R02 docs/site/: static documentation pages built from docs/merchant, ready for GitHub Pages, with
      FAQ and support policy (reply within two business days). Specify the support form: name, email,
      store URL with example, problem description, file upload, auto-reply.
- [ ] R03 docs/DEMO-STORE.md: client transfer store steps, test gateway, no apps, products with sale,
      sold out, many variants and gift card; original copy; image sizes. Add a product import CSV with
      original text and no reviews or invented claims.
- [ ] R04 Listing draft: short description, feature list of built features only, release notes.
- [ ] R05 docs/UNIQUENESS.md: what is distinct in header and navigation, product cards, media and page
      structure, with screenshots, and an honest list of areas that look generic. Include the review risk
      of the coverage calculator (app-like features are not allowed).

## Final report (<= 20 lines)
Ticked and BLOCKED; node vs BASELINE; e2e totals; Lighthouse medians; compliance PASS, FAIL and OWNER
counts; theme check; zip size; what only I can do. git status clean. Do not push.
