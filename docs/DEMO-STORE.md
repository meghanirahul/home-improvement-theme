# Demo Store Setup Guide (R03)

Use this checklist to build the Ironwood Theme Store review and demo store.

## 1. Store Setup
1. In your Shopify Partner Dashboard, create a **Client transfer store** (do not use a personal live store or a store with paid apps installed).
2. Enable the **Bogus Gateway** (Settings > Payments > Choose a provider > Bogus Gateway) so reviewers can test checkout flows safely without real charges.
3. Keep the store **free of third-party apps**. (Exception: only install Shopify Subscriptions if you want to demonstrate native selling plan UI; otherwise leave it uninstalled.)
4. Upload the release package `dist/ironwood.zip` via **Online Store > Themes > Add theme > Upload zip file**.
5. Disable storefront password protection before submitting the store URL, OR provide the storefront password in the Theme Store submission form.

## 2. Menus and Collections
- Create `main-menu` with top-level links (`Hardware`, `Lighting`, `Bathroom`, `Outdoor`, `Journal`) and nested sub-links (2-3 levels) to demonstrate the mega menu.
- Create `footer` menu with policy and help links (`About`, `Contact`, `Shipping policy`, `Return policy`, `Search`).
- Create at least 4 collections with original cover photos: `Cabinet Hardware`, `Wall Lighting`, `Door & Window`, `Site Tools`.

## 3. Required Product States
Import `docs/demo-products.csv` under **Products > Import** (covers sale pricing, sold-out inventory, multi-variant options, and gift card setup). Verify each state appears in the demo catalog:
- **On sale**: product with `Compare at price` higher than `Price` (renders Sale badge with calculated percentage).
- **Sold out**: product with inventory `0` and `deny` policy (renders Sold out badge and disables Add to cart).
- **Many variants**: product with 2+ options (for example Finish and Size) and 6+ variants with distinct variant images and color swatches.
- **Gift card**: create a Shopify Gift Card product (`Online Store > Products > Gift cards`) with denominations ($25, $50, $100, $200).
- **Rich description / specifications**: include a `<h2>Specifications</h2>` HTML table inside at least one product description.

## 4. Recommended Image Sizes
| Placement | Aspect Ratio | Recommended Size | Format |
|---|---|---|---|
| Hero / Image banner (desktop) | 16:9 or 21:9 | 2400 x 1200 px | JPG / WebP |
| Hero / Image banner (mobile) | 4:5 | 1080 x 1350 px | JPG / WebP |
| Product images | 1:1 (default) or 4:5 | 1600 x 1600 px | PNG / JPG |
| Collection cards / headers | 4:3 or 16:9 | 1600 x 1200 px | JPG / WebP |
| Blog article hero images | 16:9 | 1600 x 900 px | JPG / WebP |
| Mega menu promo tiles | 4:3 | 800 x 600 px | JPG / WebP |
| Logo | Horizontal | 400 px wide (2x crisp) | PNG / SVG |
| Favicon | 1:1 | 32 x 32 px | PNG |

## 5. Content Rules
- Write all product descriptions, banners, and journal posts with **original copy**.
- Do **not** include fabricated customer reviews, fake star ratings, fake countdown timers, or invented stock urgency.
- Do **not** use stock photos you lack commercial redistribution rights for.
- Check that every image has descriptive alt text.
