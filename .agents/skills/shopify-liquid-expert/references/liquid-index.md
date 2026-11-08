# Liquid Index — Tier 0 Name Catalog

**Source:** https://shopify.dev/docs/api/liquid/objects | /filters | /tags  
**Date verified:** 2026-11-08 (web search against shopify.dev; re-verify before Phase 3)

---

## Objects (Global — available on every template)

| Object | Purpose | Doc URL |
|---|---|---|
| `all_products` | Hash of all products by handle (deprecated for large stores) | /objects/all-products |
| `articles` | Hash of all articles by handle | /objects/article |
| `blogs` | Hash of all blogs by handle | /objects/blog |
| `cart` | Current visitor's cart | /objects/cart |
| `canonical_url` | Canonical URL of current page | /objects/canonical-url |
| `collections` | Hash of all collections by handle | /objects/collection |
| `content_for_header` | Shopify-injected `<head>` scripts | /objects/content-for-header |
| `content_for_index` | Homepage sections output slot | /objects/content-for-index |
| `content_for_layout` | Template output slot in layout | /objects/content-for-layout |
| `currencies` | All available currencies | /objects/currency |
| `current_page` | Current pagination page number | /objects/current-page |
| `current_tags` | Active tag filters on collection/blog | /objects/current-tags |
| `customer` | Logged-in customer (nil if none) | /objects/customer |
| `handle` | Handle of current resource | /objects/handle |
| `linklists` | All navigation menus hash by handle | /objects/linklist |
| `page_description` | Current page meta description | /objects/page-description |
| `page_image` | Open Graph image for current page | /objects/page-image |
| `page_title` | Current page `<title>` string | /objects/page-title |
| `pages` | Hash of all pages by handle | /objects/page |
| `predictive_search` | Predictive search results (Section Rendering API) | /objects/predictive-search |
| `product_recommendations` | AI recommendations (Section Rendering API) | /objects/product-recommendations |
| `request` | Current HTTP request info | /objects/request |
| `routes` | Localized URL paths | /objects/routes |
| `scripts` | Active Shopify Scripts discounts | /objects/script |
| `search` | Current search query/results | /objects/search |
| `section` | Current section being rendered | /objects/section |
| `settings` | Active theme settings | /objects/settings |
| `shop` | Store metadata | /objects/shop |
| `template` | Current template name/suffix | /objects/template |
| `theme` | Theme metadata | /objects/theme |

## Objects (Template-specific / Accessed via Parent)

| Object | Accessed Via | Purpose | Doc URL |
|---|---|---|---|
| `address` | `customer.addresses` | Shipping/billing address | /objects/address |
| `article` | `blog.articles`, `articles[handle]` | Blog post | /objects/article |
| `block` | `section.blocks` | Section block instance | /objects/block |
| `brand` | `shop.brand` | Store brand info | /objects/brand |
| `collection` | `collections[handle]`, template | Product collection | /objects/collection |
| `color` | settings color picker | Color setting value | /objects/color |
| `comment` | `article.comments` | Blog comment | /objects/comment |
| `currency` | `cart.currency`, `shop.currency` | Currency object | /objects/currency |
| `external_video` | product media | External video embed | /objects/external-video |
| `filter` | `collection.filters` | Collection facet filter | /objects/filter |
| `font` | settings font picker | Font object | /objects/font |
| `forloop` | inside `for` tags | Loop metadata | /objects/forloop |
| `image` | product/article/settings | Image object | /objects/image |
| `line_item` | `cart.items`, `order.line_items` | Cart/order line item | /objects/line-item |
| `link` | `linklist.links` | Navigation link | /objects/link |
| `linklist` | `linklists[handle]` | Navigation menu | /objects/linklist |
| `media` | `product.media` | Product media item | /objects/media |
| `metafield` | `object.metafields.namespace.key` | Metafield data | /objects/metafield |
| `metaobject` | metafield ref, `metaobjects[type]` | Metaobject entry | /objects/metaobject |
| `model` | product media (3D) | 3D model media | /objects/model |
| `order` | `customer.orders`, order status page | Order data | /objects/order |
| `page` | `pages[handle]`, page template | Static page | /objects/page |
| `paginate` | inside `paginate` tags | Pagination state | /objects/paginate |
| `policy` | `shop.policies` | Shop policy | /objects/policy |
| `product` | `collections.products`, product template | Product | /objects/product |
| `product_option` | `product.options_with_values` | Option (Size, Color…) | /objects/product-option |
| `quantity_rule` | `variant.quantity_rule` | Min/max/increment rules | /objects/quantity-rule |
| `rating` | metafield rating type | Star rating object | /objects/rating |
| `selling_plan` | `variant.selling_plan_allocations` | Subscription plan | /objects/selling-plan |
| `selling_plan_allocation` | `variant.selling_plan_allocations` | Plan+variant price combo | /objects/selling-plan-allocation |
| `selling_plan_group` | `product.selling_plan_groups` | Group of selling plans | /objects/selling-plan-group |
| `store_availability` | `variant.store_availabilities` | In-store pickup availability | /objects/store-availability |
| `transaction` | `order.transactions` | Payment transaction | /objects/transaction |
| `unit_price_measurement` | `variant.unit_price_measurement` | Unit pricing (per kg, per L) | /objects/unit-price-measurement |
| `variant` | `product.variants`, `line_item.variant` | Product variant | /objects/variant |
| `video` | product media | Hosted video | /objects/video |

---

## Filters — by Category

**All base URL:** https://shopify.dev/docs/api/liquid/filters/

| Category | Filter Names |
|---|---|
| **Array** | `compact`, `concat`, `first`, `join`, `last`, `map`, `reverse`, `size`, `slice`, `sort`, `sort_natural`, `sum`, `uniq`, `where` |
| **Color** | `color_brightness`, `color_contrast`, `color_darken`, `color_desaturate`, `color_extract`, `color_lighten`, `color_mix`, `color_modify`, `color_saturate`, `color_to_hex`, `color_to_hsl`, `color_to_oklch`, `color_to_rgb` |
| **Date** | `date` |
| **Math** | `abs`, `at_least`, `at_most`, `ceil`, `divided_by`, `floor`, `minus`, `modulo`, `plus`, `round`, `times` |
| **Money** | `money`, `money_with_currency`, `money_without_currency`, `money_without_trailing_zeros` |
| **String** | `append`, `base64_decode`, `base64_encode`, `base64_url_safe_decode`, `base64_url_safe_encode`, `camelize`, `capitalize`, `downcase`, `escape`, `escape_once`, `handle`/`handleize`, `hmac_sha1`, `hmac_sha256`, `lstrip`, `md5`, `newline_to_br`, `pluralize`, `prepend`, `remove`, `remove_first`, `remove_last`, `replace`, `replace_first`, `replace_last`, `rstrip`, `sha1`, `sha256`, `slice`, `split`, `strip`, `strip_html`, `strip_newlines`, `t`, `truncate`, `truncatewords`, `upcase`, `url_decode`, `url_encode`, `url_escape`, `url_param_escape` |
| **URL/Asset** | `asset_url`, `default_errors`, `default_pagination`, `file_url`, `format_address`, `global_asset_url`, `highlight`, `highlight_active_tag`, `image_tag`, `image_url`, `link_to`, `link_to_add_tag`, `link_to_remove_tag`, `link_to_tag`, `link_to_type`, `link_to_vendor`, `payment_type_svg_tag`, `placeholder_svg_tag`, `shopify_asset_url`, `url_for_type`, `url_for_vendor`, `weight_with_unit`, `within` |
| **Utility** | `default`, `json`, `type`, `where` |

---

## Tags — by Category

**All base URL:** https://shopify.dev/docs/api/liquid/tags/

| Category | Tag Names |
|---|---|
| **Control Flow** | `case`/`when`, `if`/`elsif`/`else`, `unless` |
| **Iteration** | `break`, `continue`, `for`, `tablerow` |
| **Variable** | `assign`, `capture`, `decrement`, `increment` |
| **Theme/Shopify** | `comment`, `echo`, `form`, `include` *(deprecated)*, `javascript`, `layout`, `liquid`, `paginate`, `raw`, `render`, `schema`, `section`, `sections`, `style`, `stylesheet` |
