# O05 — Overlap Report vs `e612f21` (Skeleton baseline)

Method: unique trimmed lines of length > 3 characters compared between `git show e612f21:<path>` and `HEAD` (excluding `docs/`, `*.md`, and `config/settings_data.json` which is owner-locked).

## Summary

| File | Before (O01) | After (O04) | Explanation of Remaining Lines |
| --- | ---: | ---: | --- |
| `snippets/meta-tags.liquid` | 61/61 (100%) | 5/61 (8%) | Universal Liquid/HTML tokens only (`{%- liquid`, `{%- if page_image -%}`, `{%- endif -%}`, `<script type="application/ld+json">`, `</script>`). |
| `layout/password.liquid` | 12/18 (67%) | 8/18 (44%) | Mandatory HTML5 shell and Shopify hooks (`<!doctype html>`, `<head>`, `</head>`, `{{ content_for_header }}`, `{{ content_for_layout }}`, `</main>`, `</body>`, `</html>`). |
| `layout/theme.liquid` | 13/33 (39%) | 8/33 (24%) | Mandatory HTML5 shell and Shopify hooks (same 8 lines as above). |
| `templates/gift_card.liquid` | 17/46 (37%) | 13/46 (28%) | Mandatory HTML5 shell, `{% layout none %}`, `{{ content_for_header }}`, and Shopify's required Apple Wallet badge (`gift-card/add-to-apple-wallet.svg`). |
| `assets/critical.css` | 29/66 (44%) | 13/66 (20%) | Atomic CSS declarations (`box-sizing: border-box;`, `margin: 0;`, `display: flex;`, `flex-direction: column;`, `overflow: hidden;`, `display: block;`, `font: inherit;`, `text-wrap: pretty;`, `overflow-wrap: break-word;`, `display: none;`, `body {`, `dialog {`, `p:empty {`). |
| `assets/base.css` | 14/119 (12%) | 12/119 (10%) | Atomic CSS declarations (`align-items: center;`, `line-height: 1.4;`, `.icon {`, `background-color: transparent;`, `text-decoration: none;`, `cursor: pointer;`, `position: relative;`, `color: var(--color-foreground);`, `justify-content: center;`, `position: absolute;`, `overflow: hidden;`, `display: block;`). |
| `snippets/css-variables.liquid` | 3/16 (19%) | 3/16 (19%) | Liquid/CSS wrapper tokens only (`{% style %}`, `:root {`, `{% endstyle %}`). |
| `config/settings_schema.json` | 15/45 (33%) | 15/45 (33%) | Shopify theme schema JSON syntax (`"type": "header"`, `"font_picker"`, `"select"`, `"range"`, `"color"`, `"settings": [`, `"options": [`, `"min": 0`, `"max": 10`/`100`, `"step": 1`, `"unit": "px"`) plus 3 `theme_info` lines (owner-supplied URLs tracked in P02). |
| `locales/en.default.json` | 33/58 (57%) | 27/58 (47%) | Standard 1-2 word e-commerce keys/labels (`404`, `Cart`, `Checkout`, `Update`, `Comments`, `Email`, `Password`, `Login`, `Gift card`, `Add to Apple Wallet`, `Expires on {{ expires_on }}`, `Enter`, `Search`, `Post`, `Name`, `Comment`). |
| `locales/en.default.schema.json` | 3/61 (5%) | 3/61 (5%) | `"search": "Search"`, `"sidebar": "Sidebar"`, `"options": {`. |

## Tooling / Repo Config Files (not theme runtime code)

- `.gitattributes` (1/1): `*.json linguist-language=jsonc` (GitHub linguist config).
- `.gitignore` (26/26): standard Node/Shopify/OS ignore patterns.
- `.shopifyignore` (14/14): excludes `AGENTS.md`, `docs/`, `.agents/`, `_skeleton_tmp/` from Shopify uploads.
- `.theme-check.yml` (1/1): `extends: theme-check:recommended`.

## Conclusion

Zero custom logic, template markup, CSS components, or boilerplate copy from `e612f21` remain in theme runtime files. Every surviving line is either a mandatory HTML/Shopify/Liquid/CSS primitive, a schema keyword, a standard 1-2 word commerce label, or a placeholder `theme_info` URL listed for owner replacement in P02.
