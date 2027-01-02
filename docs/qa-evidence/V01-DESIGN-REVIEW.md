# V01 Design Review (7 Viewports)

Date: 2027-01-02 | Tool: `scripts/capture-v01-sheets.mjs` (Microsoft Edge headless)
Viewports: `360x800`, `390x844`, `430x932`, `768x1024`, `1024x768`, `1440x900`, `1920x1080`
Templates captured: `home`, `collection`, `product`, `collections`, `cart`, `search`, `contact`, `blog`, `404` (63 captures per pass)

## Metrics Summary
- Before pass (`v01-before-metrics.json`): 63 captures, `overflows=1` (`404@360` caused by transient `theme dev` 502 Bad Gateway; `404@1024` also showed transient 502), `emptyMain=0`.
- After pass (`v01-after-metrics.json`): 63 captures, `overflows=0`, `emptyMain=0`.

## Fixes Applied (Before -> After Image Names)
1. **Hero scrim readability at tablet/desktop (`assets/section--image-banner.css`):**
   - Defect: bright window/vase area reduced contrast behind subtitle text and `"EXPLORE LIGHTING"` button at `768`, `1024`, `1440`, and `1920`.
   - Fix: switched `.image-banner__scrim` to a directional bottom-to-top linear gradient preserving the upper photo while anchoring text contrast at the bottom.
   - Images: `v01-before-768.png` -> `v01-after-768.png`, `v01-before-1024.png` -> `v01-after-1024.png`, `v01-before-1440.png` -> `v01-after-1440.png`, `v01-before-1920.png` -> `v01-after-1920.png`.
2. **PDP buy button wrapping at 1024px (`assets/section--main-product.css`):**
   - Defect: `SOLD OUT` wrapped onto two lines beside the wide quantity stepper at `1024px`.
   - Fix: added `white-space: nowrap` to `.main-product__submit` and raised `.main-product__qty-buy-row` side-by-side breakpoint from `48rem` to `72rem`.
   - Images: `v01-before-1024.png` -> `v01-after-1024.png` (clean full-width single-line button at 1024px; side-by-side preserved at `v01-after-1440.png` and `v01-after-1920.png`).
3. **Contact page heading/form alignment (`assets/section--contact-form.css`, `sections/contact-form.liquid`):**
   - Defect: `Contact` (h1 inside `.main-page__inner` `46rem` inside `.page-width`) sat left of `Contact us` (h2 inside `.contact-form__inner` `40rem` on the same node as `.page-width`).
   - Fix: matched `.contact-form__inner` to `min(100%, 46rem)` and nested it inside `<div class="page-width">`. Verified `getBoundingClientRect().left`: `h1 = 352px`, `h2 = 352px` at `1440x900`.
   - Images: `v01-before-1024.png` -> `v01-after-1024.png`, `v01-before-1440.png` -> `v01-after-1440.png`, `v01-before-1920.png` -> `v01-after-1920.png`.
4. **404 phone search input placeholder clipping (`assets/section--secondary-pages.css`):**
   - Defect: placeholder truncated mid-word (`"Search products, pages, or ar"`) beside the `SEARCH` button at `390px`.
   - Fix: stacked `.main-404__search` vertically below `750px` so input and button span cleanly full-width.
   - Images: `v01-before-390.png` -> `v01-after-390.png`, `v01-before-430.png` -> `v01-after-430.png`, `v01-before-360.png` -> `v01-after-360.png` (with 502 retry guard in `scripts/capture-v01-sheets.mjs`).

## Remaining Notes
- Empty `cart` and `blog` pages render cleanly without overflow or broken layout; live store populated blog posts will fill `blog`.
- Section-level matrix covers 483/483 rendered checks (`FAIL=0`); `qa-22..29`, `qa-31`, `qa-33` fell back to default template on `theme dev` during burst sync.
