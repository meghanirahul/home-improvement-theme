# MERCHANT UX (settings, blocks, sections) - read for any schema/settings item
1. One way to do one thing: no duplicate controls; a global default plus an override only when the override is rare, and the override lists "Same as ..." first.
2. Plain words a shop owner would say ("Image cards", not "cards grid"); no CSS/tech terms (px, rem, flex, grid, id, JSON).
3. Zero-config looks good: every setting has a sensible default; empty means the feature is off, never an empty box.
4. Pickers over typing: image_picker, url, link_list, collection/product pickers; where typing a name is unavoidable, `info` says exactly what to type.
5. Show only what matters: group with headers, order by importance, use visible_if for dependent settings; <= 8 visible settings per block.
6. Few knobs: a choice with 2-4 well-named options beats a slider; drop settings nobody needs (e.g. cards per row -> automatic).
7. Labels <= 40 characters, info <= 120, sentence case, every string a t: key.
8. Every option must work on mobile, in RTL and with missing images or data.
