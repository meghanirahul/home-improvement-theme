# Liquid Objects — Tier 1 Reference

**Source:** https://shopify.dev/docs/api/liquid/objects  
**Date verified:** 2026-11-08 (web search + subagent retrieval; re-verify before Phase 3)

> [!NOTE] Project design decisions (which metafields to use, section schema structure, token names) are in `docs/specs/03-shopify-architecture.md`. This file holds platform facts only.

---

## `product` Object

Available on: product templates, `collections.products`, `all_products[handle]`

| Property | Type | Notes |
|---|---|---|
| `product.id` | Integer | Shopify product ID |
| `product.title` | String | Product title |
| `product.handle` | String | URL-safe slug |
| `product.description` | String | HTML description |
| `product.url` | String | Relative URL (`/products/handle`) |
| `product.type` | String | Product type |
| `product.vendor` | String | Vendor name |
| `product.tags` | Array of String | Tag strings |
| `product.available` | Boolean | True if any variant is available |
| `product.price` | Integer | Lowest variant price in cents |
| `product.price_min` | Integer | Lowest price in cents |
| `product.price_max` | Integer | Highest price in cents |
| `product.price_varies` | Boolean | True if variants have different prices |
| `product.compare_at_price` | Integer | Lowest compare-at price in cents (nil if none) |
| `product.compare_at_price_min` | Integer | Lowest compare-at in cents |
| `product.compare_at_price_max` | Integer | Highest compare-at in cents |
| `product.compare_at_price_varies` | Boolean | True if compare-at prices vary |
| `product.variants` | Array of `variant` | All variants |
| `product.options` | Array of String | Option names (e.g. `["Size","Color"]`) |
| `product.options_with_values` | Array of `product_option` | Options with `.name` and `.values` |
| `product.has_only_default_variant` | Boolean | True if only one variant with default title |
| `product.selected_variant` | `variant` or nil | Variant from URL `?variant=ID` param; nil if no param |
| `product.selected_or_first_available_variant` | `variant` | Selected or first available; never nil |
| `product.media` | Array of `media` | All product media (images, video, 3D) |
| `product.images` | Array of `image` | Product images only |
| `product.featured_image` | `image` | First/featured image |
| `product.featured_media` | `media` | First/featured media item |
| `product.collections` | Array of `collection` | Collections this product belongs to |
| `product.metafields` | MetafieldAccess | Access via `.metafields.namespace.key` |
| `product.requires_selling_plan` | Boolean | True if purchase requires a selling plan |
| `product.selling_plan_groups` | Array of `selling_plan_group` | Available subscription plans |
| `product.quantity_price_breaks_configured?` | Boolean | True if volume pricing is configured |

**Gotcha:** `product.selected_variant` is nil when no `?variant=` URL param — always use `selected_or_first_available_variant` as safe fallback.

---

## `variant` Object

Accessed via `product.variants`, `line_item.variant`, `product.selected_or_first_available_variant`

| Property | Type | Notes |
|---|---|---|
| `variant.id` | Integer | Variant ID (used in cart mutations) |
| `variant.title` | String | Full variant title (e.g. `"Small / Red"`) |
| `variant.available` | Boolean | True if purchasable |
| `variant.price` | Integer | Price in cents |
| `variant.compare_at_price` | Integer or nil | Compare-at price in cents |
| `variant.sku` | String | SKU |
| `variant.barcode` | String | Barcode |
| `variant.weight` | Integer | Weight in grams |
| `variant.weight_unit` | String | Weight unit string |
| `variant.option1` | String | Value for first option |
| `variant.option2` | String or nil | Value for second option |
| `variant.option3` | String or nil | Value for third option |
| `variant.image` | `image` or nil | Variant-specific image |
| `variant.url` | String | URL with `?variant=ID` appended |
| `variant.requires_shipping` | Boolean | Whether shipping is required |
| `variant.taxable` | Boolean | Whether taxable |
| `variant.unit_price` | Integer or nil | Unit price in cents (nil if not configured) |
| `variant.unit_price_measurement` | `unit_price_measurement` or nil | Unit details |
| `variant.selling_plan_allocations` | Array of `selling_plan_allocation` | Available selling plans for this variant |
| `variant.quantity_rule` | `quantity_rule` | Min/max/increment purchasing rules |
| `variant.quantity_price_breaks` | Array | Volume pricing tiers |
| `variant.store_availabilities` | Array of `store_availability` | In-store pickup per location |
| `variant.requires_selling_plan` | Boolean | True if selling plan required |

---

## `collection` Object

Available on: collection templates, `collections[handle]`

| Property | Type | Notes |
|---|---|---|
| `collection.id` | Integer | Collection ID |
| `collection.title` | String | Collection title |
| `collection.handle` | String | URL slug |
| `collection.description` | String | HTML description |
| `collection.url` | String | Collection URL |
| `collection.image` | `image` or nil | Collection image |
| `collection.products` | Array of `product` | Products (must paginate beyond 50) |
| `collection.products_count` | Integer | Number of products in collection |
| `collection.all_products_count` | Integer | Total product count (ignoring filters) |
| `collection.sort_by` | String | Current sort order (e.g. `"price-ascending"`) |
| `collection.sort_options` | Array | Available sort options with `.name` and `.value` |
| `collection.filters` | Array of `filter` | Active facet filters |
| `collection.current_vendor_url` | String | URL for vendor filter |
| `collection.current_type_url` | String | URL for product-type filter |
| `collection.all_tags` | Array of String | All tags in collection |
| `collection.all_vendors` | Array of String | All vendors in collection |
| `collection.all_types` | Array of String | All product types in collection |
| `collection.next_product` | `product` or nil | Next product in sorted order |
| `collection.previous_product` | `product` or nil | Previous product in sorted order |
| `collection.metafields` | MetafieldAccess | Access metafields |

**Gotcha:** Iterating `collection.products` without `paginate` only returns up to 50 items.

---

## `cart` Object

Available: globally on all templates

| Property | Type | Notes |
|---|---|---|
| `cart.items` | Array of `line_item` | All line items |
| `cart.item_count` | Integer | Total quantity across all items |
| `cart.total_price` | Integer | Total in cents |
| `cart.original_total_price` | Integer | Pre-discount total in cents |
| `cart.total_discount` | Integer | Total discount amount in cents |
| `cart.total_weight` | Float | Total weight in grams |
| `cart.requires_shipping` | Boolean | Whether any item requires shipping |
| `cart.taxes_included` | Boolean | Whether taxes are included in prices |
| `cart.currency` | String | Currency code (e.g. `"USD"`) |
| `cart.note` | String | Cart note |
| `cart.attributes` | Hash | Custom cart attributes |
| `cart.cart_level_discount_applications` | Array | Cart-level discount objects |
| `cart.discount_applications` | Array | All discount allocations |

---

## `line_item` Object

Accessed via `cart.items`

| Property | Type | Notes |
|---|---|---|
| `line_item.id` | Integer | Variant ID |
| `line_item.key` | String | Unique line item key (variant_id:hash) |
| `line_item.quantity` | Integer | Quantity in cart |
| `line_item.title` | String | Product title |
| `line_item.variant_title` | String or nil | Variant title (nil if default) |
| `line_item.product` | `product` | Parent product |
| `line_item.variant` | `variant` | The variant |
| `line_item.price` | Integer | Unit price in cents |
| `line_item.line_price` | Integer | Line total in cents |
| `line_item.original_price` | Integer | Pre-discount unit price |
| `line_item.original_line_price` | Integer | Pre-discount line total |
| `line_item.final_price` | Integer | Final unit price after all discounts |
| `line_item.final_line_price` | Integer | Final line total after all discounts |
| `line_item.total_discount` | Integer | Total discount on this line |
| `line_item.properties` | Hash or nil | Custom line item properties |
| `line_item.sku` | String | Variant SKU |
| `line_item.url` | String | Product URL with variant param |
| `line_item.image` | `image` | Line item image |
| `line_item.vendor` | String | Vendor |
| `line_item.grams` | Integer | Weight per unit in grams |
| `line_item.unit_price` | Integer or nil | Unit price in cents |
| `line_item.unit_price_measurement` | `unit_price_measurement` or nil | Unit pricing details |
| `line_item.line_level_discount_allocations` | Array | Discount allocations on this line |
| `line_item.selling_plan_allocation` | `selling_plan_allocation` or nil | If subscription item |
| `line_item.requires_shipping` | Boolean | Whether item requires shipping |
| `line_item.taxable` | Boolean | Whether taxable |
| `line_item.gift_card` | Boolean | Whether this is a gift card |

**Gotcha:** `line_item.key` is NOT stable across cart mutations — do not store it in localStorage. Use variant_id for client-side matching.

---

## `image` Object

Accessed via `product.featured_image`, `product.images`, `section.settings.<image_picker_id>`

| Property | Type | Notes |
|---|---|---|
| `image.src` | String | CDN URL (use `image_url` filter instead) |
| `image.url` | String | Alias for `.src` |
| `image.alt` | String | Alt text set in admin |
| `image.width` | Integer | Original width in pixels |
| `image.height` | Integer | Original height in pixels |
| `image.aspect_ratio` | Float | Width ÷ height |
| `image.presentation` | Object | Contains `.focal_point` for CSS `object-position` |

**Usage:** Always use `image | image_url: width: N | image_tag` — never construct CDN URLs manually.

---

## `section` Object

Available inside any section file

| Property | Type | Notes |
|---|---|---|
| `section.id` | String | Unique section instance ID |
| `section.settings` | Hash-like | Merchant-set values by setting `id` |
| `section.blocks` | Array of `block` | Section blocks in merchant order |
| `section.index` | Integer | 1-based position among visible sections |
| `section.index0` | Integer | 0-based position |

---

## `block` Object

Accessed via `section.blocks` loop

| Property | Type | Notes |
|---|---|---|
| `block.id` | String | Unique block instance ID |
| `block.type` | String | Block type string from schema |
| `block.settings` | Hash-like | Merchant-set block setting values |
| `block.shopify_attributes` | String | Auto-generated `data-*` attrs for Theme Editor selection |

**Usage:** Always output `{{ block.shopify_attributes }}` on the block's root element for Theme Editor block selection.

---

## `request` Object

Available: globally on all templates

| Property | Type | Notes |
|---|---|---|
| `request.page_type` | String | Template context: `"index"`, `"product"`, `"collection"`, `"cart"`, `"blog"`, `"article"`, `"page"`, `"customers/login"`, `"customers/account"`, `"search"`, `"404"`, etc. |
| `request.host` | String | Store domain (e.g. `"mystore.myshopify.com"`) |
| `request.design_mode` | Boolean | True when viewed in Theme Editor |
| `request.visual_preview_mode` | Boolean | True during Theme Editor preview |
| `request.locale` | `locale` object | Current locale (`.iso_code`, `.name`, `.primary?`) |
| `request.path` | String | Current URL path |
| `request.origin` | String | Store origin URL |

---

## `routes` Object

Available: globally — provides locale-aware URL paths

| Property | Purpose |
|---|---|
| `routes.root_url` | Store root (locale-prefixed) |
| `routes.account_url` | `/account` |
| `routes.account_login_url` | `/account/login` |
| `routes.account_logout_url` | `/account/logout` |
| `routes.account_register_url` | `/account/register` |
| `routes.account_addresses_url` | `/account/addresses` |
| `routes.collections_url` | `/collections` |
| `routes.all_products_collection_url` | `/collections/all` |
| `routes.search_url` | `/search` |
| `routes.cart_url` | `/cart` |
| `routes.cart_add_url` | `/cart/add` |
| `routes.cart_change_url` | `/cart/change` |
| `routes.cart_update_url` | `/cart/update` |
| `routes.cart_clear_url` | `/cart/clear` |
| `routes.product_recommendations_url` | `/recommendations/products` |
| `routes.predictive_search_url` | `/search/suggest` |

**JS equivalent:** `window.Shopify.routes.root` — always use this as base for Ajax calls.

---

## `shop` Object (key properties)

| Property | Type | Notes |
|---|---|---|
| `shop.name` | String | Store name |
| `shop.description` | String | Store description |
| `shop.url` | String | Store URL |
| `shop.domain` | String | Primary domain |
| `shop.secure_url` | String | HTTPS URL |
| `shop.email` | String | Store email |
| `shop.currency` | String | Default currency code |
| `shop.money_format` | String | HTML money format string |
| `shop.money_with_currency_format` | String | Money+currency format string |
| `shop.taxes_included` | Boolean | Whether prices include tax |
| `shop.tax_shipping` | Boolean | Whether shipping is taxed |
| `shop.enabled_payment_types` | Array | Payment method identifiers |
| `shop.brand` | Object | Brand info (`.logo`, `.colors`, `.cover_image`) |
| `shop.metafields` | MetafieldAccess | Shop-level metafields |
| `shop.policies` | Array of `policy` | Refund, privacy, TOS, etc. |

---

## `customer` Object (key properties)

Available on: `customers/*` templates; nil elsewhere unless logged in

| Property | Type | Notes |
|---|---|---|
| `customer.id` | Integer | Customer ID |
| `customer.email` | String | Email address |
| `customer.first_name` | String | First name |
| `customer.last_name` | String | Last name |
| `customer.name` | String | Full name |
| `customer.addresses` | Array of `address` | All saved addresses |
| `customer.default_address` | `address` | Default shipping address |
| `customer.orders` | Array of `order` | Order history |
| `customer.orders_count` | Integer | Total orders placed |
| `customer.total_spent` | Integer | Total spent in cents |
| `customer.tags` | Array of String | Customer tags |
| `customer.accepts_marketing` | Boolean | Email opt-in status |

---

## `paginate` Object

Available inside `{% paginate ... %}...{% endpaginate %}` blocks

| Property | Type | Notes |
|---|---|---|
| `paginate.current_page` | Integer | Current page number (1-based) |
| `paginate.pages` | Integer | Total page count |
| `paginate.page_size` | Integer | Items per page |
| `paginate.items` | Integer | Total item count |
| `paginate.current_offset` | Integer | Items skipped before current page |
| `paginate.previous` | `part` or nil | Previous page link |
| `paginate.next` | `part` or nil | Next page link |
| `paginate.parts` | Array of `part` | All page link objects |

**`part` sub-object:** `.title` (String), `.url` (String), `.is_link` (Boolean — false for current page and ellipsis)

---

## `filter` Object (Collection Filters)

Accessed via `collection.filters`

| Property | Type | Notes |
|---|---|---|
| `filter.label` | String | Display label (e.g. `"Color"`) |
| `filter.type` | String | `"list"`, `"boolean"`, or `"price_range"` |
| `filter.param_name` | String | URL param name (e.g. `"filter.p.m.custom.color"`) |
| `filter.values` | Array of `filter_value` | Available filter values |
| `filter.active_values` | Array of `filter_value` | Currently selected values |
| `filter.inactive_values` | Array of `filter_value` | Unselected values |
| `filter.min_value` | `filter_value` | Min price (price_range only) |
| `filter.max_value` | `filter_value` | Max price (price_range only) |
| `filter.range_min` | Integer | Absolute min price in cents |
| `filter.range_max` | Integer | Absolute max price in cents |

**`filter_value` sub-object:**
| Property | Notes |
|---|---|
| `.label` | Display label |
| `.value` | URL param value |
| `.count` | Product count with this value |
| `.active?` | Whether currently selected |
| `.url_to_add` | URL to add this filter |
| `.url_to_remove` | URL to remove this filter |
