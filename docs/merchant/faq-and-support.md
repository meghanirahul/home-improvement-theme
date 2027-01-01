# FAQ and Support Policy

## Frequently Asked Questions

### How do I switch color presets?
Ironwood v1.0.0 launches with one preset named **Ironwood**. You can customize all palette, typography, button, input, and spacing tokens directly under **Theme settings**.

### How do I configure mega menu promotional cards?
In the **Header** section, add a **Mega menu promo** block. Set **Menu item** to match the exact title of a top-level menu item, choose a **Layout** (`Inherit`, `Columns`, `Cards`, or `Sidebar`), and optionally assign up to two images, headings, and links.

### Does the cart drawer work without JavaScript?
When JavaScript is disabled, clicking the cart icon navigates to the standard `/cart` page where customers can update quantities, edit notes, and proceed to checkout.

### How do subscriptions work?
Ironwood renders native Shopify selling plan markup when a product has selling plans assigned via a compatible subscriptions app (such as the Shopify Subscriptions app).

### How do I show or hide the coverage calculator on specific products?
Connect the **Coverage per unit** setting to a product metafield dynamic source. Leave the metafield blank on products that do not need a calculator; the block hides itself automatically.

### Why are prices aligned in columns?
Ironwood applies `tabular-nums` typography across prices, totals, SKU/weight rows, and quantity inputs so figures stay vertically aligned.

## Support Policy

**Response time:** We reply to all support inquiries within **two business days**.

**Included in theme support:**
- Setup guidance for built-in Theme Editor sections, blocks, and global settings.
- Bug fixes for defects in unmodified Ironwood theme code.
- Compatibility guidance for standard Shopify OS 2.0 features.

**Not included in theme support:**
- Custom feature development, third-party app customization, or editing custom Liquid snippets.
- Storefront copywriting, photography, or SEO consulting.
- Issues caused by modifications to theme code or unsupported browser versions.

## Support Form Specification

Before launching the live support page, configure your form endpoint (e.g., Formspree, Zendesk, or Help Scout) with these required fields:
- **Name** (`text`, required): merchant or developer contact name.
- **Email** (`email`, required): reply email address.
- **Store URL** (`url`, required, placeholder `https://your-store.myshopify.com`): Shopify storefront URL so support can reproduce the issue.
- **Problem description** (`textarea`, required): steps to reproduce, affected page or section name, and browser/device details.
- **Attachment** (`file`, optional, accept `.png,.jpg,.jpeg,.webp,.pdf,.txt`): screenshot or log showing the issue.
- **Auto-reply**: immediate confirmation email noting ticket receipt and the two-business-day response window.
