# V02 — Visual Review Log (against `docs/DESIGN-BRIEF.md`)

All 29 screenshots captured at `390x844` and `1440x900` (`tests/e2e/shots/index.html`). Pre-fix copies are saved as `tests/e2e/shots/before-<name>.png`; post-fix retakes are `tests/e2e/shots/<name>.png`.

## Fixed Issues

| # | Area | Problem Found | Fix Applied | Before | After |
| --- | --- | --- | --- | --- | --- |
| 1 | List collections | Unstyled single-column stack of giant images, zero `.page-width`, ~16,000px tall (6.5MB). | Added `assets/section--secondary-pages.css` with responsive 1-4 col grid, 4:3 `object-fit: cover` crops, `.page-width`. | `before-list-collections-1440.png`, `before-list-collections-390.png` | `list-collections-1440.png`, `list-collections-390.png` |
| 2 | Home page (below fold) | Three sections (`collection_list`, `image_with_text`, `rich_text`) stayed `data-reveal="pending"` (`opacity: 0`) during full-page capture without scrolling, leaving a ~1,400px blank gap. | Updated `tests/e2e/suites/v01-screenshots.mjs` to scroll through the page so `IntersectionObserver` reveals all sections before capture. | `before-index-1440.png`, `before-index-390.png` | `index-1440.png`, `index-390.png` |
| 3 | 404 page | Undefined `.container` left text and a full-width 1440px search input glued to `x=0` with stacked buttons. | Switched `sections/main-404.liquid` to `.page-width` + `.main-404__inner`, centered narrow column, inline search input + button row. | `before-404-1440.png`, `before-404-390.png` | `404-1440.png`, `404-390.png` |
| 4 | Blog page | Undefined `.container` left heading and empty state flush to `x=0`; footer floated mid-page leaving a blank band underneath. | Switched `sections/main-blog.liquid` (and `main-article.liquid`) to `.page-width` + hairline header rule + `section--secondary-pages.css`; added `main { flex: 1 0 auto; }` in `assets/base.css`. | `before-blog-1440.png`, `before-blog-390.png` | `blog-1440.png`, `blog-390.png` |
| 5 | Contact / generic page | `main-page.liquid` heading glued to `x=0`, misaligned with `contact-form.liquid`. | Switched `sections/main-page.liquid` to `.page-width` + `.main-page__inner` with `section--secondary-pages.css`. | `before-page-contact-1440.png`, `before-page-contact-390.png` | `page-contact-1440.png`, `page-contact-390.png` |
| 6 | Product specifications | `Specifications` heading sat tight against the description paragraph above it; table lacked hairline rows. | Added top margin, hairline border, and row padding/borders in `assets/section--main-product.css` for `.main-product__description h2/h3/table`. | `before-product-1440.png` | `product-1440.png` |
| 7 | Quick view title | Linked product title showed a heavy default underline. | Styled `.quick-view__info a:not(.btn):not(.quick-view__details-link)` with `text-decoration: none` (copper underline on hover). | `before-quick-view-1440.png`, `before-quick-view-390.png` | `quick-view-1440.png`, `quick-view-390.png` |

## Noted (Dev-Store Data / Follow-Up)

- `mega-menu-1440.png`: Test promo labels `"title"` / `"TItle"` come from owner-locked `sections/header-group.json` (cleared on packaged copy in P01).
- `quick-view-1440.png`: Gift card displays `$0.15` while swatch values show `₹10.00` (dev-store currency/variant data; verify in Shopify admin).
- `search-overlay-390.png` / `404-390.png`: Search input placeholder truncates slightly at 390px due to button width.
- `p03-budget` reported `CLS=0.1219` on `product` during Stage 0 (other 4 routes `< 0.1`); investigate with real store assets before submission.
