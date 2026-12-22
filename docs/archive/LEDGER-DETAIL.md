# Verification Ledger Detail (Archived from VERIFICATION-LEDGER.md)

Moved during Batch TD.4 to keep `docs/qa-evidence/VERIFICATION-LEDGER.md` compact. Do not read unless asked.

---

## Phase 2 Fix Commit Lists

- **Gate-3 baseline hash:** 2132b9e
- **Gate-4 fail hash:** 7dc21a8
- **Gate-5 fail hash:** 58a5862 (tab real-editor path missing; schema-bug fixed in 2i.4)
- **Gate-6 run 2:** owner-run evidence on dirty tree (verified-hash n/a, store demo-zzhohmdk; see `docs/archive/phase2/gate-attempt-6-run2.md`)
- **Gate-7 hash:** f2f7852 (clean pushed tree, store demo-zzhohmdk, dev theme 192323944647; see `docs/archive/phase2/gate-attempt-7.md`)
- **Gate-8 hash:** a5d6fa8 (clean pushed tree, Run A demo-zzhohmdk vw=1745 + Run B theme-dev-frptbhox vw=1920; see `docs/archive/phase2/gate-attempt-8.md`)
- **Gate-9 hash:** 4faf76e (store theme-dev-frptbhox, vw=1920; PASS 22/22, 1 SKIP; see `docs/qa-evidence/gate-attempt-9.md`)
- **Batch-2H fixes:** 2c39404 (10.2 drawer CSS), fd55549 (11.2 harness blocks), 3b30784 (11.1 probe), 0c16db7 (10.3+11.3+12)
- **Batch-2I fixes:** cb83087 (2i.2 firstSelectedIndex), 96a5321 (2i.3 tabs init-apply), 0805f79 (2i.4 harness tab blocks), bccd235 (2i.5 contract-attrs vacuous guard)
- **Batch-2K fixes:** bf3b638 (2k.0 spec), 1a14aaa (2k.1 run2 evidence), a0b350c (2k.1b Option B spec), ef1eb96 (2k.2 listener logic + tests), a0e2cea (2k.3 instrument stack groups), 2f3d807 (2k.4 L1 classification), 3ee2519 (2k.5 H18e), f2f7852 (2k.6 docs)
- **Batch-2L fixes:** 46c80ba (2l.0 spec), b36da47 (2l.1 gate-attempt-7.md), ab80ba1 (2l.2 registrar-based classifyStack + 8 tests), 12901bd (2l.3 L1 detail)
- **Batch-2M fixes:** 21aa70b (2m.0 spec), b7166e7 (2m.1 gate-attempt-8.md), 29e5c5e (2m.2 diffByOrigin + 8 tests), bc8fca3 (2m.3 L1 diffByOrigin + vacuity guard), ab8a520 (2m.4 H18f positive control)

## Detailed Gate-9 Outputs

- `H6`: LTR left=1479 vw=1920 >=959; RTL right=441 <=961 (`docs/qa-evidence/gate-attempt-9.md`)
- `H10`: detail prints `type:?`, defect 12a deferred (`docs/qa-evidence/gate-attempt-9.md`)
- `H18e`: `addedOk:true(origin:theme) removedOk:true unmatchedOk:true`
- `H18f`: `d1.theme.net:2 d2.theme.net:0 unmatched:0->0`
- `H19`: `accOpened:true accLoad:true sibClosed:true desel:true tabActivated:true h19c:true`
- `L1`: `theme-origin:+0 (live 28->27) | unknown:+0 (live 1->1) | foreign-via-theme:+0 | foreign-other:+0`
- `D1`: full probe text 10:09:57-10:10:05 in `docs/archive/phase2/gate-attempt-7.md`

## D2 Alignment Probe & Fix (`553761b`, 2026-12-20, `http://127.0.0.1:9292/`)

- **Expected alignment:** `docs/BATCH-3A-SPEC.md:65` and `assets/section--header.css:72-79`.
- **Root causes:** (1) `.header__menu-toggle { display: none; }` overridden by later `.header__icon { display: inline-flex; }` (same `(0,1,0)` specificity), shifting `primaryNav.centerX` `+7.78px` LTR / `-7.78px` RTL; (2) flex asymmetric track centering (`logo=99.56px` vs `actionsGroup=140px`, `-20.22px` drift).
- **Pre/Post (px):** 1440 LTR/RTL `primaryNav` CX `727.78`/`712.22` -> `720` (0.00px drift, `501.237px 173.525px 501.237px`); 1920 LTR/RTL `960.28`/`944.72` -> `960` (0.00px drift, `501.234px 173.531px 501.234px`). Post-fix `scrollWidth === clientWidth` (`1440/1440`, `1920/1920`), `menuToggle: none`.

## D0 Read-Only Findings (2026-12-20)

- CLI version: `shopify version` = `5.2.8`.
- 4 `UnusedDocParam` warnings in `snippets/responsive-image.liquid` (`widths` L12, `fit` L15, `class` L16, `alt` L17; 62 files inspected). CLI `4.9.4` reported 0 offenses (65 files).
- `section--*` prefix documented in `.agents/rules/css-tokens.md:20`, `docs/ARCHITECTURE-DECISIONS.md:36`, `docs/BATCH-3A-SPEC.md:45,65,119`, `docs/JAVASCRIPT-ARCHITECTURE.md:28`, `docs/WEB-COMPONENTS.md:135`.

## BATCH-3A Self-Audit Table (3.1-3.5)

| Item | Acceptance Criterion | Evidence (`file:line`) |
|---|---|---|
| 3.1 | `role="region"` + localized `aria-label`, empty `text` renders nothing | `sections/announcement-bar.liquid:6,11-12` |
| 3.1 | Tokens, logical props, `:focus-visible`, reduced motion | `assets/section--announcement-bar.css:8-10,16,24,37,45-48` |
| 3.2 | `<header>` + `<nav aria-label>`, `aria-current="page"`, live `cart.item_count`, eager LCP logo | `sections/header.liquid:25,53-54,71,78,100,122-125` |
| 3.2 | D1 AA contrast text `inherit` (15.60:1) + copper underline (3.40:1 >=3:1) | `assets/section--header.css:99,106-108` |
| 3.2 | D3 full-bleed mobile row divider | `assets/section--header.css:202-222` |
| 3.2 | D2 desktop nav alignment probe/fix | DONE (`553761b`, 0.00px drift at 1440/1920 LTR+RTL) |
| 3.3 | Uses `ironwood-drawer` (`data-side="start"`) + `ironwood-accordion`, empty menu renders nothing | `snippets/mobile-nav-drawer.liquid:7,14-15,32` |
| 3.3 | Trigger button (`data-dialog-open`, `aria-controls`, `aria-haspopup`) | `sections/header.liquid:32-40` |
| 3.3 | Progressive enhancement (no-JS row visible until drawer upgrades) | `assets/section--header.css:187-200` |
| 3.4 | Disclosure `<button aria-expanded aria-controls>` + sibling `<a href>` fallback | `sections/header.liquid:74-96` |
| 3.4 | Escape focus return, outside click, focusout, editor events, `nextMenuState` | `assets/component--mega-menu.js:20,46-79,98-106`, `assets/core--ui-logic.js:268-276` |
| 3.4 | 3-level links + optional promo block via `responsive-image`, no hover-only, reduced motion | `snippets/mega-menu.liquid:29-76`, `assets/component--mega-menu.css:172-179` |
| 3.5 | Blocks (`link_list`, `text`, `newsletter` via native `{% form 'customer' %}`), empty renders nothing | `sections/footer.liquid:26-112` |
| 3.5 | Social links from global settings, `shop.enabled_payment_types` | `sections/footer.liquid:10-16,117-136,144-149` |
| 3.5 | Native `{% form 'localization' %}` gated on `available_countries`/`languages.size > 1` | `snippets/localization-form.liquid:9-18,23-77` |
| 3.5 | Tokens, logical props, reduced motion, no `!important` | `assets/section--footer.css:8-11,17,199,235-242` |

## 3C.2/3C.3 Live Browser Notes (2026-12-22)

- F0 PASS (`theme dev`, no password page; console: `frame-ancestors` CSP + `/favicon.ico` 404).
- 3C.2 `#mobile-nav-drawer dialog` (`get_css_styles`, 360x800): LTR+RTL `padding/border-width/margin:0px`, `max-inline-size:360px`, `max-block-size:800px`; Esc returns focus to `button "Menu"`. Caveats: opaque bg from `critical.css:57` + UA `display:block`; harness RTL double chevron (`component--accordion.css:40` `summary::after` + `.mobile-nav__chevron`); harness at 360px = `21 PASS / 1 FAIL (H6) / 1 SKIP (H14)`.
- 3C.3 Cart icon: `link "Cart (0 items)"` -> `/cart` at 360 & 1440 (1440 hit transient CLI `502`).
