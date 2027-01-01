# Metafields for Specifications and Coverage Calculator

Ironwood does not hard-code any private metafield namespace. Instead, attach Shopify product metafields through **dynamic sources** in the Theme Editor so you keep full control over your data model.

## 1. Product Specifications (Collapsible row or Description)

You can display technical specifications in two native ways:

- **Rich text in Product Description**: Add a `<h2>Specifications</h2>` followed by a standard HTML table (`Material`, `Dimensions`, `Weight`, `Finish`, etc.). Ironwood automatically styles the table with hairline rules.
- **Collapsible row blocks** on the **Product** (`main-product`) section:
  1. Add a **Collapsible row** block in the Theme Editor.
  2. Enter a **Heading** (for example `Specifications` or `Dimensions`).
  3. Click the dynamic source icon next to **Content** and link a product metafield (type: **Rich text** or **Multi-line text**).

Recommended product metafield examples (create under **Settings > Custom data > Products**):

| Label | Recommended key | Type |
| --- | --- | --- |
| Material | `specs.material` | Single line text |
| Dimensions | `specs.dimensions` | Single line text |
| Technical sheet | `specs.details` | Rich text |

## 2. Coverage Calculator Block

On the **Product** (`main-product`) section, add the **Coverage calculator** block (limit: 1 per product section).

Block settings (exact Theme Editor labels):

- **Coverage per unit** (`text`): Numeric coverage supplied by one unit (for example `2.5`). Connect this field to a product metafield using the dynamic source icon so each product can display its own coverage value.
  - Recommended metafield type: **Single line text** or **Number (decimal)** storing a plain numeric value without unit suffixes (e.g., `2.5`, not `2.5 m2`).
- **Coverage unit** (`select`): `Square meters` (`m2`) or `Square feet` (`ft2`).
- **Default waste (%)** (`range`): `0%` to `30%`, step `5%`, default `10%`.

> **Note:** When **Coverage per unit** is blank or non-numeric, the calculator stays hidden cleanly so products without coverage data never show an empty or broken widget.

## 3. Project Guide Section (`project-guide`)

The **Project guide** section (used standalone or inside `templates/article.project-guide.json`) includes an optional **Enable coverage calculator** checkbox. When enabled, any **Material** block with **Uses coverage calculator** checked and a plain numeric **Coverage per unit** value (for example `2.5`) is automatically updated when shoppers click **Calculate quantities**. Skill level and time needed are plain text fields and stay hidden when blank.
