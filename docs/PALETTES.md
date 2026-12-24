# Palettes (Ironwood)

Presets in `config/settings_data.json`: A "Foundry" (default), B "Workshop", C "Slate".

|Role|Setting ID|A Foundry|B Workshop|C Slate|
|-|-|-|-|-|
|paper|`color_background`|#F4F1EB|#F6F4F0|#F3F2EE|
|mineral1|`color_surface`|#E9E4DA|#ECE8E1|#E4E3DD|
|mineral2|`color_surface_alt`|#D8D1C3|#DAD4C8|#D3D2CB|
|ink|`color_foreground`|#17191A|#17191A|#17191A|
|ink-muted|`color_ink_muted`|#4A4F50|#4A4F50|#4A4F50|
|line-strong|`color_line_strong`|#6B7071|#6B7071|#6B7071|
|structure|`color_dark_background`|#1F3A33|#1C1D1F|#27343D|
|structure-text|`color_dark_foreground`|#F4F1EB|#F6F4F0|#F3F2EE|
|structure-muted|`color_structure_muted`|#B9BDB6|#B9BDB6|#B9BDB6|
|structure-line|`color_structure_line`|#8E948F|#8E948F|#8E948F|
|copper|`color_accent`|#B87333|#B87333|#B87333|
|copper-hover|`color_copper_hover`|#C98446|#C98446|#C98446|
|accent-on-dark|`color_accent_on_dark`|#D79A5B|#D79A5B|#D79A5B|
|header-bg|`header_background`|#F4F1EB|#26272A|#F3F2EE|
|header-text|`header_foreground`|#17191A|#F6F4F0|#17191A|
|header-accent|`header_accent`|#B87333|#D79A5B|#B87333|
|header-focus|`header_focus`|#17191A|#D79A5B|#17191A|

Copper rules: fills, underlines, and focus on paper only; never text on paper (3.4:1); never non-text on mineral1 (2.99:1). Button = copper fill + ink label; hover = copper-hover.

Contrast is enforced by `tests/node/palette-contrast.test.mjs`.
