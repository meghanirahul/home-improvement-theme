# Ironwood Theme Editor Reference

Generated from `config/settings_schema.json`, `sections/*.liquid`, and `locales/en.default.schema.json`. Labels match the Theme Editor verbatim.

## Global Theme Settings

### Colors
- **Page background** (`color`)
- **Page text** (`color`)
- **Muted text** (`color`)
- **Primary button / link** (`color`)
- **Primary button text** (`color`)
- **Secondary button** (`color`)
- **Secondary button text** (`color`)
- **Accent (copper)** (`color`)
- **Accent hover (copper)** (`color`)
- **Accent on dark** (`color`)
- **Accent text** (`color`)
- **Card surface** (`color`)
- **Alternate surface** (`color`)
- **Border color** (`color`)
- **Strong border / rule** (`color`)
- **Border opacity** (`range`)
- **Dark scheme background** (`color`)
- **Dark scheme text** (`color`)
- **Dark scheme muted text** (`color`)
- **Dark scheme border / rule** (`color`)
- **Dark scheme surface** (`color`)
- **Header accent** (`color`)
- **Header focus ring** (`color`)
- **Success** (`color`)
- **Warning** (`color`)
- **Error** (`color`)

### Typography
- **Heading typeface** (`font_picker`)
- **Heading size scale** (`range`)
- **Heading weight** (`select`)
- **Heading capitalization** (`select`)
- **Body typeface** (`font_picker`)
- **Body size scale** (`range`)
- **Body line height** (`range`)

### Layout
- **Max page width** (`range`)
- **Content column width** (`range`)
- **Page side padding (desktop)** (`range`)
- **Page side padding (mobile)** (`range`)

### Spacing
- **Section vertical padding** (`range`)
- **Grid gap** (`range`)
- **Component gap** (`range`)

### Buttons
- **Border radius** (`range`)
- **Horizontal padding** (`range`)
- **Vertical padding** (`range`)
- **Text capitalization** (`select`)
- **Letter spacing** (`range`)

### Form inputs
- **Border radius** (`range`)
- **Border thickness** (`range`)

### Cards
- **Border radius** (`range`)

### Animations
- **Animation speed** (`select`)
- **Enable scroll reveal** (`checkbox`) - Subtly reveals sections below the fold. Always disabled for reduced motion.

### Header
- **Height (desktop)** (`range`)
- **Height (mobile)** (`range`)
- **Background** (`color`)
- **Text and icon color** (`color`)

### Cart
- **Cart style** (`select`) - Drawer cart requires JavaScript enabled. Page cart works without JS.
- **Show order note** (`checkbox`)

### Social media
- **Instagram URL** (`text`)
- **Facebook URL** (`text`)
- **Pinterest URL** (`text`)
- **YouTube URL** (`text`)
- **TikTok URL** (`text`)

### Favicon
- **Favicon image** (`image_picker`) - Will be scaled down to 32x32px. Use a square .png or .svg.

### Product cards
- **Image shape** (`select`)
- **Show second image on hover** (`checkbox`)
- **Show vendor** (`checkbox`)
- **Show sale percentage** (`checkbox`)
- **Show color swatches** (`checkbox`)

## Sections

### Announcement bar (`announcement-bar`)
- **Announcement text** (`text`)
- **Link** (`url`)
- **Show bottom divider** (`checkbox`)
- **Show country and language selectors** (`checkbox`)

### Cart drawer (`cart-drawer`)

### Collage (`collage`)
- **Heading** (`text`)
- Block: **Image**
  - **Image** (`image_picker`)
- Block: **Product**
  - **Product** (`product`)
- Block: **Collection**
  - **Collection** (`collection`)
- Block: **Video**
  - **Video** (`video`)

### Collapsible content (`collapsible-content`)
- **Heading** (`text`)
- **Include FAQ structured data** (`checkbox`)
- Block: **Row**
  - **Heading** (`text`)
  - **Answer** (`richtext`)

### Collection list (`collection-list`)
- **Heading** (`text`)
- **Columns on desktop** (`select`)
- Block: **Collection**
  - **Collection** (`collection`)

### Complementary products (`complementary-products`)

### Contact form (`contact-form`)
- **Heading** (`text`)

### Custom Liquid (`custom-liquid`)
- **Custom code** (`liquid`) - Add custom markup or snippets. This content is not sanitized.

### Blog posts (`featured-blog`)
- **Heading** (`text`)
- **Blog** (`blog`)
- **Number of posts** (`range`)
- **Show view all link** (`checkbox`)

### Featured collection (`featured-collection`)
- **Heading** (`text`)
- **Collection** (`collection`)
- **Products to show** (`range`)
- **Columns on desktop** (`select`)
- **Show view all link** (`checkbox`)
- **Show quick add button** (`checkbox`)

### Featured product (`featured-product`)
- **Product** (`product`)
- Block: **Vendor**
- Block: **Title**
- Block: **Price**
- Block: **Variant picker**
- Block: **Quantity selector**
- Block: **Buy buttons**
  - **Show dynamic checkout button** (`checkbox`)
  - **Show gift card recipient form** (`checkbox`)
- Block: **Description**
- Block: **Collapsible row**
  - **Heading** (`text`)
  - **Row content** (`richtext`)
- Block: **Custom code**
  - **Custom code** (`liquid`) - Add custom markup or snippets.
- Block: **App block** (`@app`)

### Footer (`footer`)
- **Footer menu** (`link_list`)
- **Show payment icons** (`checkbox`)
- **Show social links** (`checkbox`)
- **Enable country/region selector** (`checkbox`)
- **Enable language selector** (`checkbox`)
- **Show Follow on Shop button** (`checkbox`)
- Block: **Menu**
  - **Heading** (`text`)
  - **Menu** (`link_list`)
- Block: **Text**
  - **Heading** (`text`)
  - **Text** (`richtext`)
- Block: **Newsletter**
  - **Heading** (`text`)
  - **Text** (`richtext`)

### Header (`header`)
- **Logo image** (`image_picker`)
- **Logo width** (`range`)
- **Logo height** (`range`)
- **Main navigation menu** (`link_list`)
- **Enable sticky header** (`checkbox`)
- **Transparent header on home page** (`checkbox`) - Overlays the first home page banner and turns solid on scroll or hover.
- **Transparent header text color** (`color`)
- **Account menu** (`link_list`)
- **Mega menu layout** (`select`) - Used for every menu item that has sub-menus. Change one item with a Mega menu item block.
- **Card image shape** (`select`)
- **Enable predictive search** (`checkbox`)
- **Popular searches** (`text`) - Comma-separated terms shown when the search box is empty.
- Block: **Mega menu item**
  - **Menu item name** (`text`) - Type the top-level link exactly as in your menu, for example Shop.
  - **Layout for this item** (`select`)
  - **Image** (`image_picker`)
  - **Heading** (`text`)
  - **Link** (`url`)
  - **Image** (`image_picker`)
  - **Heading** (`text`)
  - **Link** (`url`)

### Image banner (`image-banner`)
- **Background image** (`image_picker`)
- **Heading** (`text`)
- **Text** (`textarea`)
- **First button label** (`text`)
- **First button link** (`url`)
- **Second button label** (`text`)
- **Second button link** (`url`)

### Image with text (`image-with-text`)
- **Image** (`image_picker`)
- **Image placement** (`select`)
- Block: **Heading**
  - **Heading** (`text`)
- Block: **Text**
  - **Text** (`richtext`)
- Block: **Button**
  - **Button label** (`text`)
  - **Button link** (`url`)

### Logo list (`logo-list`)
- **Heading** (`text`)
- Block: **Logo**
  - **Image** (`image_picker`)
  - **Link** (`url`)

### Page not found (`main-404`)

### Article (`main-article`)
- Block: **App block** (`@app`)

### Blog posts (`main-blog`)
- Block: **App block** (`@app`)

### Cart (`main-cart`)
- **Show accelerated checkout buttons** (`checkbox`)
- Block: **App block** (`@app`)

### Collection (`main-collection`)
- **Show breadcrumbs** (`checkbox`)
- **Show collection image** (`checkbox`)
- **Show collection description** (`checkbox`)
- **Subcollection links menu** (`link_list`)
- **Number of columns on desktop** (`range`)
- **Products per page** (`range`)
- **Show quick add button** (`checkbox`)
- **Filter layout** (`select`)
- **Open filter groups** (`select`)
- Block: **App block** (`@app`)
- Block: **Promo tile**
  - **Image** (`image_picker`)
  - **Heading** (`text`)
  - **Text** (`textarea`)
  - **Link label** (`text`)
  - **Link** (`url`)
  - **Position in list** (`range`) - Shown on page 1 when no filters are active.

### Account (`main-customers-account`)

### Activate account (`main-customers-activate-account`)

### Addresses (`main-customers-addresses`)

### Login (`main-customers-login`)

### Order (`main-customers-order`)

### Register (`main-customers-register`)

### Reset password (`main-customers-reset-password`)

### Collections list (`main-list-collections`)
- **Sort collections by** (`select`)

### Page (`main-page`)
- Block: **App block** (`@app`)

### Password page (`main-password`)
- **Logo** (`image_picker`)
- **Logo width** (`range`)

### Product information (`main-product`)
- **Show breadcrumbs** (`checkbox`)
- Block: **Vendor**
- Block: **Title**
- Block: **Price**
- Block: **Tax note**
- Block: **Variant picker**
- Block: **Quantity selector**
- Block: **Pickup availability**
- Block: **Complementary products**
  - **Heading** (`text`)
  - **Maximum products to show** (`range`)
- Block: **Sticky add to cart**
- Block: **Specifications table**
- Block: **Description**
- Block: **Collapsible row**
  - **Heading** (`text`)
  - **Row content** (`richtext`)
- Block: **Custom code**
  - **Custom code** (`liquid`) - Add custom markup or snippets.
- Block: **Buy buttons**
  - **Show dynamic checkout button** (`checkbox`)
  - **Show gift card recipient form** (`checkbox`)
- Block: **Coverage calculator**
  - **Coverage per unit** (`text`) - Connect a dynamic source with the area covered by one unit.
  - **Coverage unit** (`select`)
  - **Default waste percent** (`range`)
- Block: **App block** (`@app`)

### Search results (`main-search`)
- **Show quick add button** (`checkbox`)
- **Filter layout** (`select`)
- **Open filter groups** (`select`)
- Block: **App block** (`@app`)

### Columns (`multicolumn`)
- **Heading** (`text`)
- **Columns per row** (`range`)
- Block: **Column**
  - **Image** (`image_picker`)
  - **Icon** (`select`)
  - **Heading** (`text`)
  - **Text** (`richtext`)
  - **Link label** (`text`)
  - **Link** (`url`)

### Newsletter (`newsletter`)
- **Heading** (`text`)
- **Text** (`richtext`)

### Pickup availability (`pickup-availability`)

### Predictive search (`predictive-search`)

### Downloads (`product-downloads`)
- **Heading** (`text`)
- Block: **Download link**
  - **Label** (`text`)
  - **Link** (`url`)
  - **Note** (`text`)

### Product recommendations (`product-recommendations`)
- **Heading** (`text`)
- **Maximum products to show** (`range`)
- **Show quick add button** (`checkbox`)

### Specifications (`product-specifications`)
- **Heading** (`text`)
- Block: **Specification row**
  - **Label** (`text`)
  - **Value** (`text`)

### Project kit (`project-kit`)
- **Heading** (`text`)
- Block: **Product**
  - **Product** (`product`)

### Quick view (`quick-view`)

### Recently viewed (`recently-viewed-card`)

### Recently viewed (`recently-viewed`)
- **Heading** (`text`)
- **Maximum products** (`range`)

### Rich text (`rich-text`)
- Block: **Heading**
  - **Heading** (`text`)
- Block: **Text**
  - **Text** (`richtext`)
- Block: **Button**
  - **Button label** (`text`)
  - **Button link** (`url`)

### Shop the room (`shop-the-room`)
- **Heading** (`text`)
- **Room image** (`image_picker`)
- Block: **Hotspot**
  - **Product** (`product`)
  - **Horizontal position** (`range`)
  - **Vertical position** (`range`)

### Slideshow (`slideshow`)
- **Auto-rotate slides** (`checkbox`)
- **Change slides every** (`range`)
- Block: **Slide**
  - **Image** (`image_picker`)
  - **Heading** (`text`)
  - **Text** (`textarea`)
  - **Button label** (`text`)
  - **Button link** (`url`)

### Testimonials (`testimonials`)
- **Heading** (`text`)
- Block: **Testimonial**
  - **Quote** (`textarea`)
  - **Author** (`text`)
  - **Role or location** (`text`)

### Utility bar (`utility-bar`)
- **Style** (`select`)
- **Show country and language selectors** (`checkbox`)
- Block: **Link**
  - **Label** (`text`)
  - **Link** (`url`)

### Video (`video`)
- **Heading** (`text`)
- **Cover image** (`image_picker`)
- **Video** (`video`)
- **Video URL** (`video_url`)
- **Video alt text** (`text`)
