# Theme Store Compliance Audit (C01)

Date: 2027-01-01
Base: `2d70d05`
Scope: Shopify Theme Store requirements checklist for Ironwood v1.0.0.
Statuses: `PASS`, `FAIL`, `OWNER` (requires owner action before submission).

| # | Check | Status | Evidence |
|---|---|---|---|
| 1 | No designer, developer, or affiliate links | PASS | `Select-String` across `layout/`, `sections/`, `snippets/` returned 0 matches for designer/affiliate/credit/built-by links. Only `powered_by_link` in `sections/footer.liquid`. |
| 2 | Product page data points (title, vendor, description, price, compare-at, unit price, media, variants, SKU, buy buttons, pickup availability, selling plans, gift card recipient form, tax/shipping note, structured data) | PASS | `sections/main-product.liquid`, `snippets/product-block.liquid`, `snippets/product-gallery.liquid`, `snippets/price.liquid`, `snippets/selling-plans.liquid`, `snippets/gift-card-recipient-form.liquid`, `snippets/meta-tags.liquid` (`product \| structured_data`). |
| 3 | Collection page data points (title, image, description, filters, sort, pagination, empty state) | PASS | `sections/main-collection.liquid` and `snippets/facets.liquid` render all listed fields and states. |
| 4 | Collection list data points (image, title, sort, pagination, empty state) | PASS | `sections/main-list-collections.liquid` supports sort, pagination, collection images, and empty state. |
| 5 | Cart page data points (items, variant options, line item properties, unit price, selling plan allocation, line/cart discounts, qty update, remove, order note, total price, tax/shipping note, checkout, dynamic checkout) | PASS | `sections/main-cart.liquid`, `snippets/cart-line.liquid`, `snippets/cart-summary.liquid`. |
| 6 | Blog page data points (title, tags, article image, author/date, excerpt_or_content, pagination, empty state) | PASS | `sections/main-blog.liquid`. |
| 7 | Article page data points (title, author, date, hero image, content, tags, back-to-blog link, comments with moderated/success/error/disabled states, Article JSON-LD) | PASS | Fixed in C01: added `article.tags` and `blog.url` back-to-blog link in `sections/main-article.liquid`; comments and `Article` JSON-LD verified in `sections/main-article.liquid` and `snippets/meta-tags.liquid`. |
| 8 | Search page data points (search form, filters, sort, product/page/article results, pagination, empty/no-results states) | PASS | `sections/main-search.liquid` and `snippets/facets.liquid`. |
| 9 | 404 page data points (search form, continue shopping link) | PASS | `sections/main-404.liquid` includes `routes.search_url` form and continue link. |
| 10 | Gift card page data points (balance, initial value, code, copy button, QR code, expiry, Apple Wallet pass_url, print button, shop link) | PASS | `templates/gift_card.liquid`. |
| 11 | Password page data points (logo/shop name, password message, storefront_password form with errors, admin login link, lang attribute) | PASS | Fixed in C01: added `/admin` store-owner login link in `sections/main-password.liquid` and `assets/section--password.css`; `layout/password.liquid` includes `<html lang="...">`. |
| 12 | Required templates (`index`, `product`, `collection`, `list-collections`, `cart`, `blog`, `article`, `page`, `page.contact`, `search`, `404`, `password`, `gift_card.liquid`, `customers/*`) | PASS | All 13 top-level templates and all 7 `templates/customers/*.json` templates present. |
| 13 | Custom Liquid section and blocks | PASS | `sections/custom-liquid.liquid` exists; `custom_liquid` block available in `sections/main-product.liquid` and `sections/featured-product.liquid`. |
| 14 | App block (`@app`) support | PASS | Present in 8 sections: `featured-product`, `main-article`, `main-blog`, `main-cart`, `main-collection`, `main-page`, `main-product`, `main-search`. |
| 15 | Social icon settings empty by default with placeholders | PASS | All 5 `social_*_link` settings in `config/settings_schema.json` have no default value and use example `placeholder` URLs. |
| 16 | Open Graph and Twitter Card tags | PASS | `snippets/meta-tags.liquid` outputs `og:site_name`, `og:type`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:secure_url`, `og:price:*`, `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`. |
| 17 | Favicon setting rendered in theme layout | PASS | `layout/theme.liquid` lines 9-11 render `settings.favicon`. |
| 18 | `theme_info` metadata complete | OWNER | `config/settings_schema.json` has `theme_name: "Ironwood"`, `theme_version: "1.0.0"`, `theme_author: "Ironwood Theme"`. Placeholder `theme_documentation_url` and `theme_support_url` must be replaced with live URLs before submission. |
| 19 | `link_list` defaults set | PASS | `sections/header.liquid` (`main-menu`, `customer-account-main-menu`), `sections/footer.liquid` (`footer`). |
| 20 | `lang` attribute on `<html>` | PASS | Both `layout/theme.liquid` and `layout/password.liquid` output `<html lang="{{ request.locale.iso_code }}" dir="...">`. |
| 21 | `routes` object used (no hard-coded storefront URLs) | PASS | `audit-c01.mjs` found 0 hard-coded storefront `href="/cart|/search|/collections|/account|/products"` paths across `sections/` and `snippets/`. |
| 22 | Payment icons rendered dynamically | PASS | `sections/footer.liquid` iterates `shop.enabled_payment_types` with `payment_type_svg_tag`. |
| 23 | No minified first-party JS/CSS files | PASS | 0 non-vendor `.min.js`/`.min.css` files; 0 non-vendor single-line >5KB files in `assets/`. |
| 24 | SEO tags and structured data | PASS | Canonical, meta description, page_title in `layout/theme.liquid` & `snippets/meta-tags.liquid`; JSON-LD in `snippets/meta-tags.liquid` (Product, Article), `snippets/breadcrumbs.liquid` (BreadcrumbList), `sections/collapsible-content.liquid` (FAQPage). |
| 25 | No `templates/robots.txt.liquid` | PASS | Verified absent (`Test-Path` = `False`). |
| 26 | No `config/markets.json` | PASS | Verified absent (`Test-Path` = `False`). |
| 27 | `coverage_calculator` block review risk (app-like feature) | OWNER | Documented for owner review; Theme Store reviewers may reject calculator-style blocks if deemed app-like. Keep documented in `docs/UNIQUENESS.md` (R05). |
| 28 | Hindi & Arabic translation native review | OWNER | `locales/hi.json` and `locales/ar.json` maintain key parity (including C01 additions) but need native-speaker review before public launch. |
| 29 | Subscriptions / pickup / gift card currency & QR / checkout live verification | OWNER | Requires real store checkout, payment gateway, and Shopify Subscriptions app verification by owner. |

## Summary
- PASS: 25
- FAIL: 0 (2 gaps fixed in C01: article tags + back-to-blog link; password `/admin` link)
- OWNER: 4
