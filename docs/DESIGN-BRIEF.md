# DESIGN BRIEF (Ironwood) - read for any visual/CSS item
Direction (locked): Modern Industrial Editorial Commerce. Spec sheet meets magazine: trade-counter trust, editorial calm.
GOAL: premium, Theme-Store-grade shell and catalogue for home improvement; consumers and trade buyers; scannable in 3 seconds.
FORMAT: OS 2.0 sections; mobile-first from 320; content max-width from tokens.
LAYOUT: 12-col grid; one asymmetric editorial moment per page; dense product data, generous section spacing; 1px hairline rules instead of boxes; sticky header keeps one height (no layout shift); announcement and utility bars scroll away.
TYPE: max 2 families via font_picker settings (never hard-coded); display face with character for headings, neutral text face, tabular figures for price/specs; small uppercase tracked labels for categories and spec keys; fluid clamp() scale from tokens.
COLOUR ROLES: paper (page), mineral 1-2 (surfaces), ink (text), structure (deep surface: announcement bar, footer, mega accents), copper (action/focus/underline only, <=5% of pixels, never as text on paper: 3.4:1). Text >= 4.5:1, UI/graphics >= 3:1. Only colours from tokens.
SHAPE/DEPTH: sharp or 2px corners; one shadow token, floating layers only (mega, drawer, toast); no card-on-card.
MOTION: opacity/transform, 150-250 ms; reduced-motion = none; never delay LCP or purchase.
MOTIF (optional, max one per page): tape-measure tick divider from a CSS gradient.
NEGATIVE: no purple/indigo gradients; no uniform rounded cards with soft shadows; no icon-in-circle feature rows; no centered-everything layouts; no emoji/lorem; no pure #000/#fff; no large copper fills; one accent only; no stock SaaS patterns; no fake data.
CHECK before commit (print 5 lines): 3 visible hierarchy levels; contrast numbers for every new pair; 320 and 1440 screenshots if browser works; tokens only; scan against NEGATIVE.
