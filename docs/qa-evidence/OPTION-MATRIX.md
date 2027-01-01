# Option Matrix

Generated: 2027-01-01T10:39:27.979Z
Templates: templates/page.qa-1.json (25), templates/page.qa-2.json (5), templates/page.qa-3.json (25), templates/page.qa-4.json (25), templates/page.qa-5.json (21), templates/page.qa-6.json (16), templates/page.qa-7.json (25), templates/page.qa-8.json (25), templates/page.qa-9.json (25), templates/page.qa-10.json (23), templates/page.qa-11.json (19), templates/page.qa-12.json (25), templates/page.qa-13.json (25), templates/page.qa-14.json (24), templates/page.qa-15.json (25), templates/page.qa-16.json (21), templates/page.qa-17.json (18), templates/page.qa-18.json (25), templates/page.qa-19.json (25), templates/page.qa-20.json (25), templates/page.qa-21.json (23), templates/page.qa-22.json (25), templates/page.qa-23.json (20), templates/page.qa-24.json (18), templates/page.qa-25.json (17), templates/page.qa-26.json (13), templates/page.qa-27.json (13), templates/page.qa-28.json (25), templates/page.qa-29.json (16), templates/page.qa-30.json (17)
Summary: PASS=592, FAIL=0, NOT APPLICABLE=54

## Section Options
| Section | Option | Value | Status | Evidence |
| --- | --- | --- | --- | --- |
| before-after | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| before-after | before_label | probe-text | PASS | 390: text changed / 1440: text changed |
| before-after | after_label | probe-text | PASS | 390: text changed / 1440: text changed |
| before-after | start_position | 90 | PASS | 390: dom/html changed / 1440: dom/html changed |
| before-after | caption | probe-text | PASS | 390: height 306.5->340.2; text changed / 1440: height 850.7->885.1; text changed |
| before-after | image_shape | original | PASS | 390: height 306.5->463.1; mediaRatio 1.778->1; mediaStyles.aspectRatio 16 / 9->auto / 1440: height 850.7->1375.7; mediaRatio 1.778->1; mediaStyles.aspectRatio 16 / 9->auto |
| before-after | image_shape | square | PASS | 390: height 306.5->463.1; mediaRatio 1.778->1; mediaStyles.aspectRatio 16 / 9->1 / 1 / 1440: height 850.7->1375.7; mediaRatio 1.778->1; mediaStyles.aspectRatio 16 / 9->1 / 1 |
| before-after | image_shape | portrait | PASS | 390: height 306.5->552.6; mediaRatio 1.778->0.8; mediaStyles.aspectRatio 16 / 9->4 / 5 / 1440: height 850.7->1675.7; mediaRatio 1.778->0.8; mediaStyles.aspectRatio 16 / 9->4 / 5 |
| before-after | image_shape | landscape | PASS | 390: height 306.5->373.6; mediaRatio 1.778->1.333; mediaStyles.aspectRatio 16 / 9->4 / 3 / 1440: height 850.7->1075.7; mediaRatio 1.778->1.333; mediaStyles.aspectRatio 16 / 9->4 / 3 |
| before-after | image_shape_mobile | original | PASS | 390: height 306.5->463.1; mediaRatio 1.778->1; mediaStyles.aspectRatio 16 / 9->auto / 1440: dom/html changed |
| before-after | image_shape_mobile | square | PASS | 390: height 306.5->463.1; mediaRatio 1.778->1; mediaStyles.aspectRatio 16 / 9->1 / 1 / 1440: dom/html changed |
| before-after | image_shape_mobile | portrait | PASS | 390: height 306.5->552.6; mediaRatio 1.778->0.8; mediaStyles.aspectRatio 16 / 9->4 / 5 / 1440: dom/html changed |
| before-after | image_shape_mobile | landscape | PASS | 390: height 306.5->373.6; mediaRatio 1.778->1.333; mediaStyles.aspectRatio 16 / 9->4 / 3 / 1440: dom/html changed |
| before-after | image_shape_mobile | wide | PASS | 390: dom/html changed / 1440: dom/html changed |
| before-after | padding_top | 120 | PASS | 390: height 306.5->313.5; innerStyles.paddingTop 33px->40px / 1440: height 850.7->910.7; innerStyles.paddingTop 60px->120px |
| before-after | padding_top | 0 | PASS | 390: height 306.5->273.5; innerStyles.paddingTop 33px->0px / 1440: height 850.7->790.7; innerStyles.paddingTop 60px->0px |
| before-after | padding_bottom | 120 | PASS | 390: height 306.5->313.5; innerStyles.paddingBottom 33px->40px / 1440: height 850.7->910.7; innerStyles.paddingBottom 60px->120px |
| before-after | padding_bottom | 0 | PASS | 390: height 306.5->273.5; innerStyles.paddingBottom 33px->0px / 1440: height 850.7->790.7; innerStyles.paddingBottom 60px->0px |
| before-after | mobile_spacing | compact | PASS | 390: height 306.5->282.5; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| before-after | mobile_spacing | none | PASS | 390: height 306.5->240.5; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| before-after | mobile_spacing | desktop | PASS | 390: height 306.5->360.5; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| before-after | section_width | full | PASS | 390: dom/html changed / 1440: height 850.7->940.7; headingStyles.width 1200px->1360px; mediaStyles.width 1200px->1360px |
| before-after | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| before-after | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| before-after | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| before-after | heading_size | small | PASS | 390: height 306.5->302.3; headingStyles.fontSize 22px->18px / 1440: height 850.7->842.3; headingStyles.fontSize 34px->26px |
| before-after | heading_size | large | PASS | 390: height 306.5->312.8; headingStyles.fontSize 22px->28px / 1440: height 850.7->861.2; headingStyles.fontSize 34px->44px |
| before-after | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| collage | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| collage | image_shape | original | PASS | 390: height 1126.2->1305.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: height 979.2->1076.6; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto |
| collage | image_shape | square | PASS | 390: height 1126.2->1305.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: height 979.2->1076.6; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 |
| collage | image_shape | portrait | PASS | 390: height 1126.2->1484.2; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: height 979.2->1173.9; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 |
| collage | image_shape | wide | PASS | 390: height 1126.2->991.9; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: height 979.2->906.2; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 |
| collage | image_shape_mobile | original | PASS | 390: height 1126.2->1305.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: dom/html changed |
| collage | image_shape_mobile | square | PASS | 390: height 1126.2->1305.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: dom/html changed |
| collage | image_shape_mobile | portrait | PASS | 390: height 1126.2->1484.2; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: dom/html changed |
| collage | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| collage | image_shape_mobile | wide | PASS | 390: height 1126.2->991.9; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: dom/html changed |
| collage | padding_top | 120 | PASS | 390: height 1126.2->1133.2; innerStyles.paddingTop 33px->40px / 1440: height 979.2->1039.2; innerStyles.paddingTop 60px->120px |
| collage | padding_top | 0 | PASS | 390: height 1126.2->1093.2; innerStyles.paddingTop 33px->0px / 1440: height 979.2->919.2; innerStyles.paddingTop 60px->0px |
| collage | padding_bottom | 120 | PASS | 390: height 1126.2->1133.2; innerStyles.paddingBottom 33px->40px / 1440: height 979.2->1039.2; innerStyles.paddingBottom 60px->120px |
| collage | padding_bottom | 0 | PASS | 390: height 1126.2->1093.2; innerStyles.paddingBottom 33px->0px / 1440: height 979.2->919.2; innerStyles.paddingBottom 60px->0px |
| collage | mobile_spacing | compact | PASS | 390: height 1126.2->1102.2; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| collage | mobile_spacing | none | PASS | 390: height 1126.2->1060.2; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| collage | mobile_spacing | desktop | PASS | 390: height 1126.2->1180.2; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| collage | section_width | full | PASS | 390: dom/html changed / 1440: height 979.2->1072.5; headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px |
| collage | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| collage | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| collage | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| collage | heading_size | small | PASS | 390: height 1126.2->1122; headingStyles.fontSize 22px->18px / 1440: height 979.2->970.8; headingStyles.fontSize 34px->26px |
| collage | heading_size | large | PASS | 390: height 1126.2->1132.5; headingStyles.fontSize 22px->28px / 1440: height 979.2->989.7; headingStyles.fontSize 34px->44px |
| collage | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| collapsible-content | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| collapsible-content | enable_faq_schema | true | PASS | 390: json-ld changed / 1440: json-ld changed |
| collapsible-content | padding_top | 120 | PASS | 390: height 263.5->270.5; innerStyles.paddingTop 33px->40px / 1440: height 332.5->392.5; innerStyles.paddingTop 60px->120px |
| collapsible-content | padding_top | 0 | PASS | 390: height 263.5->230.5; innerStyles.paddingTop 33px->0px / 1440: height 332.5->272.5; innerStyles.paddingTop 60px->0px |
| collapsible-content | padding_bottom | 120 | PASS | 390: height 263.5->270.5; innerStyles.paddingBottom 33px->40px / 1440: height 332.5->392.5; innerStyles.paddingBottom 60px->120px |
| collapsible-content | padding_bottom | 0 | PASS | 390: height 263.5->230.5; innerStyles.paddingBottom 33px->0px / 1440: height 332.5->272.5; innerStyles.paddingBottom 60px->0px |
| collapsible-content | mobile_spacing | compact | PASS | 390: height 263.5->239.5; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| collapsible-content | mobile_spacing | none | PASS | 390: height 263.5->197.5; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| collapsible-content | mobile_spacing | desktop | PASS | 390: height 263.5->317.5; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| collapsible-content | section_width | full | PASS | 390: dom/html changed / 1440: dom/html changed |
| collapsible-content | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| collapsible-content | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| collapsible-content | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| collapsible-content | heading_size | small | PASS | 390: height 263.5->259.3; headingStyles.fontSize 22px->18px / 1440: height 332.5->324.1; headingStyles.fontSize 34px->26px |
| collapsible-content | heading_size | large | PASS | 390: height 263.5->269.8; headingStyles.fontSize 22px->28px / 1440: height 332.5->343; headingStyles.fontSize 34px->44px |
| collapsible-content | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| collection-list | heading | probe-text | PASS | 390: headingStyles.width 141.781px->121.891px; text changed / 1440: headingStyles.width 219.109px->188.375px; text changed |
| collection-list | image_shape | original | PASS | 390: mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto |
| collection-list | image_shape | square | PASS | 390: mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 |
| collection-list | image_shape | portrait | PASS | 390: mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 |
| collection-list | image_shape | wide | PASS | 390: mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 |
| collection-list | image_shape_mobile | original | PASS | 390: mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: dom/html changed |
| collection-list | image_shape_mobile | square | PASS | 390: mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: dom/html changed |
| collection-list | image_shape_mobile | portrait | PASS | 390: mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: dom/html changed |
| collection-list | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| collection-list | image_shape_mobile | wide | PASS | 390: mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: dom/html changed |
| collection-list | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 502.7->1151.7; mediaStyles.width 386.656px->588px |
| collection-list | columns_desktop | 4 | PASS | 390: dom/html changed / 1440: height 502.7->426.4; mediaStyles.width 386.656px->285px |
| collection-list | mobile_layout | slideshow | PASS | 390: height 454.6->347.5; mediaStyles.width 173px->279.234px / 1440: dom/html changed |
| collection-list | padding_top | 120 | PASS | 390: height 454.6->461.6; innerStyles.paddingTop 33px->40px; gridStyles.paddingTop 33px->40px / 1440: height 502.7->562.7; innerStyles.paddingTop 60px->120px; gridStyles.paddingTop 60px->120px |
| collection-list | padding_top | 0 | PASS | 390: height 454.6->421.6; innerStyles.paddingTop 33px->0px; gridStyles.paddingTop 33px->0px / 1440: height 502.7->442.7; innerStyles.paddingTop 60px->0px; gridStyles.paddingTop 60px->0px |
| collection-list | padding_bottom | 120 | PASS | 390: height 454.6->461.6; innerStyles.paddingBottom 33px->40px; gridStyles.paddingBottom 33px->40px / 1440: height 502.7->562.7; innerStyles.paddingBottom 60px->120px; gridStyles.paddingBottom 60px->120px |
| collection-list | padding_bottom | 0 | PASS | 390: height 454.6->421.6; innerStyles.paddingBottom 33px->0px; gridStyles.paddingBottom 33px->0px / 1440: height 502.7->442.7; innerStyles.paddingBottom 60px->0px; gridStyles.paddingBottom 60px->0px |
| collection-list | mobile_spacing | compact | PASS | 390: height 454.6->430.6; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| collection-list | mobile_spacing | none | PASS | 390: height 454.6->388.6; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| collection-list | mobile_spacing | desktop | PASS | 390: height 454.6->508.6; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| collection-list | section_width | full | PASS | 390: dom/html changed / 1440: height 502.7->542.7; mediaStyles.width 386.656px->440px |
| collection-list | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218); gridStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218); gridStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| collection-list | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| collection-list | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| collection-list | heading_size | small | PASS | 390: height 454.6->450.4; headingStyles.width 141.781px->116px; headingStyles.fontSize 22px->18px / 1440: height 502.7->494.3; headingStyles.width 219.109px->167.547px; headingStyles.fontSize 34px->26px |
| collection-list | heading_size | large | PASS | 390: height 454.6->460.9; headingStyles.width 141.781px->180.438px; headingStyles.fontSize 22px->28px / 1440: height 502.7->513.2; headingStyles.width 219.109px->283.547px; headingStyles.fontSize 34px->44px |
| collection-list | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| contact-form | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| contact-form | padding_top | 120 | PASS | 390: height 583.5->590.5; innerStyles.paddingTop 33px->40px / 1440: height 644->704; innerStyles.paddingTop 60px->120px |
| contact-form | padding_top | 0 | PASS | 390: height 583.5->550.5; innerStyles.paddingTop 33px->0px / 1440: height 644->584; innerStyles.paddingTop 60px->0px |
| contact-form | padding_bottom | 120 | PASS | 390: height 583.5->590.5; innerStyles.paddingBottom 33px->40px / 1440: height 644->704; innerStyles.paddingBottom 60px->120px |
| contact-form | padding_bottom | 0 | PASS | 390: height 583.5->550.5; innerStyles.paddingBottom 33px->0px / 1440: height 644->584; innerStyles.paddingBottom 60px->0px |
| contact-form | mobile_spacing | compact | PASS | 390: height 583.5->559.5; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| contact-form | mobile_spacing | none | PASS | 390: height 583.5->517.5; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| contact-form | mobile_spacing | desktop | PASS | 390: height 583.5->637.5; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| contact-form | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 560px->1360px |
| contact-form | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| contact-form | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| contact-form | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| contact-form | heading_size | small | PASS | 390: height 583.5->579.3; headingStyles.fontSize 22px->18px / 1440: height 644->635.6; headingStyles.fontSize 34px->26px |
| contact-form | heading_size | large | PASS | 390: height 583.5->589.8; headingStyles.fontSize 22px->28px / 1440: height 644->654.5; headingStyles.fontSize 34px->44px |
| contact-form | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| custom-liquid | custom_liquid | probe-liquid | PASS | 390: text changed / 1440: text changed |
| custom-liquid | padding_top | 120 | PASS | 390: height 24.8->64.8; innerStyles.paddingTop 0px->40px / 1440: height 25.6->145.6; innerStyles.paddingTop 0px->120px |
| custom-liquid | padding_bottom | 120 | PASS | 390: height 24.8->64.8; innerStyles.paddingBottom 0px->40px / 1440: height 25.6->145.6; innerStyles.paddingBottom 0px->120px |
| custom-liquid | mobile_spacing | compact | PASS | 390: dom/html changed / 1440: dom/html changed |
| custom-liquid | mobile_spacing | none | PASS | 390: dom/html changed / 1440: dom/html changed |
| custom-liquid | mobile_spacing | desktop | PASS | 390: dom/html changed / 1440: dom/html changed |
| custom-liquid | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| custom-liquid | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| custom-liquid | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| featured-blog | heading | probe-text | PASS | 390: headingStyles.width 156.828px->121.891px; text changed / 1440: headingStyles.width 242.359px->188.375px; text changed |
| featured-blog | post_limit | 6 | PASS | 390: height 1323.8->2562.8; text changed / 1440: height 597.6->1036.6; text changed |
| featured-blog | show_view_all | false | PASS | 390: height 1323.8->1320.1; text changed / 1440: height 597.6->594.7; text changed |
| featured-blog | image_shape | original | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape | square | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape | portrait | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape | wide | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape_mobile | original | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape_mobile | square | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape_mobile | portrait | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | image_shape_mobile | wide | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-blog | mobile_layout | slideshow | PASS | 390: height 1323.8->419; gridStyles.paddingInlineStart 0px->16px; gridStyles.paddingInlineEnd 0px->16px / 1440: dom/html changed |
| featured-blog | padding_top | 120 | PASS | 390: height 1323.8->1330.8; innerStyles.paddingTop 33px->40px / 1440: height 597.6->657.6; innerStyles.paddingTop 60px->120px |
| featured-blog | padding_top | 0 | PASS | 390: height 1323.8->1290.8; innerStyles.paddingTop 33px->0px / 1440: height 597.6->537.6; innerStyles.paddingTop 60px->0px |
| featured-blog | padding_bottom | 120 | PASS | 390: height 1323.8->1330.8; innerStyles.paddingBottom 33px->40px / 1440: height 597.6->657.6; innerStyles.paddingBottom 60px->120px |
| featured-blog | padding_bottom | 0 | PASS | 390: height 1323.8->1290.8; innerStyles.paddingBottom 33px->0px / 1440: height 597.6->537.6; innerStyles.paddingBottom 60px->0px |
| featured-blog | mobile_spacing | compact | PASS | 390: height 1323.8->1299.8; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| featured-blog | mobile_spacing | none | PASS | 390: height 1323.8->1257.8; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| featured-blog | mobile_spacing | desktop | PASS | 390: height 1323.8->1377.8; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| featured-blog | section_width | full | PASS | 390: dom/html changed / 1440: height 597.6->650.9; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 384px 384px 384px->437.328px 437.328px 437.344px |
| featured-blog | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| featured-blog | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| featured-blog | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| featured-blog | heading_size | small | PASS | 390: height 1323.8->1321.8; headingStyles.width 156.828px->128.312px; headingStyles.fontSize 22px->18px / 1440: height 597.6->590.6; headingStyles.width 242.359px->185.328px; headingStyles.fontSize 34px->26px |
| featured-blog | heading_size | large | PASS | 390: height 1323.8->1328.8; headingStyles.width 156.828px->199.594px; headingStyles.fontSize 22px->28px / 1440: height 597.6->606.6; headingStyles.width 242.359px->313.641px; headingStyles.fontSize 34px->44px |
| featured-blog | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| featured-collection | heading | probe-text | PASS | 390: headingStyles.width 157.219px->121.891px; text changed / 1440: headingStyles.width 242.969px->188.375px; text changed |
| featured-collection | products_to_show | 12 | PASS | 390: height 821->1538.4 / 1440: height 627.8->1095.4 |
| featured-collection | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 627.8->1705.4; gridStyles.gridTemplateColumns 285px 285px 285px 285px->588px 588px; mediaStyles.width 285px->588px |
| featured-collection | columns_desktop | 3 | PASS | 390: dom/html changed / 1440: height 627.8->1282.7; gridStyles.gridTemplateColumns 285px 285px 285px 285px->386.656px 386.672px 386.656px; mediaStyles.width 285px->386.656px |
| featured-collection | mobile_layout | slideshow | PASS | 390: height 821->486.8; gridStyles.paddingInlineStart 0px->16px; gridStyles.paddingInlineEnd 0px->16px / 1440: dom/html changed |
| featured-collection | show_view_all | false | PASS | 390: height 821->815.8; text changed / 1440: text changed |
| featured-collection | show_quick_add | false | PASS | 390: innerWidth 0->390; innerStyles.paddingTop 0px->33px; innerStyles.paddingBottom 0px->33px / 1440: innerWidth 0->1440; innerStyles.paddingTop 0px->60px; innerStyles.paddingBottom 0px->60px |
| featured-collection | image_shape | original | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | image_shape | portrait | PASS | 390: height 821->907.5; mediaRatio 1->0.8; mediaStyles.aspectRatio 1 / 1->4 / 5 / 1440: height 627.8->699; mediaRatio 1->0.8; mediaStyles.aspectRatio 1 / 1->4 / 5 |
| featured-collection | image_shape | landscape | PASS | 390: height 821->734.5; mediaRatio 1->1.333; mediaStyles.aspectRatio 1 / 1->4 / 3 / 1440: height 627.8->556.5; mediaRatio 1->1.333; mediaStyles.aspectRatio 1 / 1->4 / 3 |
| featured-collection | image_shape | wide | PASS | 390: height 821->669.7; mediaRatio 1->1.778; mediaStyles.aspectRatio 1 / 1->16 / 9 / 1440: height 627.8->503.1; mediaRatio 1->1.778; mediaStyles.aspectRatio 1 / 1->16 / 9 |
| featured-collection | image_shape_mobile | original | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | image_shape_mobile | square | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | image_shape_mobile | portrait | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | image_shape_mobile | wide | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | padding_top | 120 | PASS | 390: height 821->828 / 1440: height 627.8->687.8 |
| featured-collection | padding_top | 0 | PASS | 390: height 821->788 / 1440: height 627.8->567.8 |
| featured-collection | padding_bottom | 120 | PASS | 390: height 821->828 / 1440: height 627.8->687.8 |
| featured-collection | padding_bottom | 0 | PASS | 390: height 821->788 / 1440: height 627.8->567.8 |
| featured-collection | mobile_spacing | compact | PASS | 390: height 821->797 / 1440: dom/html changed |
| featured-collection | mobile_spacing | none | PASS | 390: height 821->755 / 1440: dom/html changed |
| featured-collection | mobile_spacing | desktop | PASS | 390: height 821->875 / 1440: dom/html changed |
| featured-collection | section_width | full | PASS | 390: dom/html changed / 1440: height 627.8->667.8; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 285px 285px 285px 285px->325px 325px 325px 325px |
| featured-collection | color_scheme | soft | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | color_scheme | dark | PASS | 390: headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); gridStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); mediaStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); gridStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); mediaStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| featured-collection | color_scheme | ink | PASS | 390: headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); gridStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); mediaStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); gridStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); mediaStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| featured-collection | heading_size | small | PASS | 390: height 821->817; headingStyles.width 157.219px->128.641px; headingStyles.fontSize 22px->18px / 1440: height 627.8->620.8; headingStyles.width 242.969px->185.797px; headingStyles.fontSize 34px->26px |
| featured-collection | heading_size | large | PASS | 390: height 821->826; headingStyles.width 157.219px->200.094px; headingStyles.fontSize 22px->28px / 1440: height 627.8->637.8; headingStyles.width 242.969px->314.438px; headingStyles.fontSize 34px->44px |
| featured-collection | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| featured-product | gallery_layout | grid | PASS | 390: height 1362.2->2166.2; imgs changed; text changed / 1440: gridStyles.display grid->flex; gridStyles.gridTemplateColumns 72px 588.656px->none; gridStyles.alignItems start->normal |
| featured-product | gallery_layout | stacked | PASS | 390: height 1362.2->2166.2; imgs changed; text changed / 1440: height 1086.1->2174; imgs changed; text changed |
| featured-product | gallery_thumbnails | bottom | PASS | 390: dom/html changed / 1440: gridStyles.display grid->flex; gridStyles.gridTemplateColumns 72px 588.656px->none; gridStyles.alignItems start->normal |
| featured-product | gallery_thumbnails | none | PASS | 390: imgs changed / 1440: gridStyles.display grid->flex; gridStyles.gridTemplateColumns 72px 588.656px->none; gridStyles.alignItems start->normal |
| featured-product | gallery_mobile_indicator | counter | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-product | gallery_mobile_indicator | none | PASS | 390: text changed / 1440: text changed |
| featured-product | gallery_show_arrows | false | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-product | gallery_media_width | small | PASS | 390: dom/html changed / 1440: height 1086.1->866; headingStyles.width 483.328px->676.656px; gridStyles.width 676.656px->483.328px |
| featured-product | gallery_media_width | large | PASS | 390: dom/html changed / 1440: height 1086.1->1407.3; headingStyles.width 483.328px->386.656px; gridStyles.width 676.656px->773.328px |
| featured-product | gallery_media_ratio | square | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-product | gallery_media_ratio | portrait | PASS | 390: height 1362.2->1459.7 / 1440: dom/html changed |
| featured-product | gallery_sticky_media | false | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-product | enable_zoom | false | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-product | zoom_trigger | button | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-product | padding_top | 120 | PASS | 390: height 1362.2->1369.2; innerStyles.paddingTop 33px->40px / 1440: height 1086.1->1146.1; innerStyles.paddingTop 60px->120px |
| featured-product | padding_top | 0 | PASS | 390: height 1362.2->1329.2; innerStyles.paddingTop 33px->0px / 1440: height 1086.1->1026.1; innerStyles.paddingTop 60px->0px |
| featured-product | padding_bottom | 120 | PASS | 390: height 1362.2->1369.2; innerStyles.paddingBottom 33px->40px / 1440: height 1086.1->1146.1; innerStyles.paddingBottom 60px->120px |
| featured-product | padding_bottom | 0 | PASS | 390: height 1362.2->1329.2; innerStyles.paddingBottom 33px->0px / 1440: height 1086.1->1026.1; innerStyles.paddingBottom 60px->0px |
| featured-product | mobile_spacing | compact | PASS | 390: height 1362.2->1338.2; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| featured-product | mobile_spacing | none | PASS | 390: height 1362.2->1296.2; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| featured-product | mobile_spacing | desktop | PASS | 390: height 1362.2->1416.2; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| featured-product | section_width | full | PASS | 390: dom/html changed / 1440: height 1086.1->962; headingStyles.width 483.328px->550px; gridStyles.width 676.656px->770px |
| featured-product | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| featured-product | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| featured-product | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| icon-features | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| icon-features | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 214.5->313.3; gridStyles.gridTemplateColumns 386.656px 386.672px 386.656px->590px 590px |
| icon-features | columns_desktop | 4 | PASS | 390: dom/html changed / 1440: gridStyles.gridTemplateColumns 386.656px 386.672px 386.656px->285px 285px 285px 285px |
| icon-features | mobile_layout | slideshow | PASS | 390: height 361.3->792.7; gridStyles.gridTemplateColumns 358px->0px 279.234px 279.234px; gridStyles.overflowX visible->auto / 1440: dom/html changed |
| icon-features | padding_top | 120 | PASS | 390: height 361.3->377.3; innerStyles.paddingTop 24px->40px / 1440: height 214.5->294.5; innerStyles.paddingTop 40px->120px |
| icon-features | padding_top | 0 | PASS | 390: height 361.3->337.3; innerStyles.paddingTop 24px->0px / 1440: height 214.5->174.5; innerStyles.paddingTop 40px->0px |
| icon-features | padding_bottom | 120 | PASS | 390: height 361.3->377.3; innerStyles.paddingBottom 24px->40px / 1440: height 214.5->294.5; innerStyles.paddingBottom 40px->120px |
| icon-features | padding_bottom | 0 | PASS | 390: height 361.3->337.3; innerStyles.paddingBottom 24px->0px / 1440: height 214.5->174.5; innerStyles.paddingBottom 40px->0px |
| icon-features | mobile_spacing | compact | PASS | 390: height 361.3->345.3; innerStyles.paddingTop 24px->16px; innerStyles.paddingBottom 24px->16px / 1440: dom/html changed |
| icon-features | mobile_spacing | none | PASS | 390: height 361.3->313.3; innerStyles.paddingTop 24px->0px; innerStyles.paddingBottom 24px->0px / 1440: dom/html changed |
| icon-features | mobile_spacing | desktop | PASS | 390: height 361.3->393.3; innerStyles.paddingTop 24px->40px; innerStyles.paddingBottom 24px->40px / 1440: dom/html changed |
| icon-features | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 386.656px 386.672px 386.656px->440px 440px 440px |
| icon-features | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| icon-features | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| icon-features | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| icon-features | heading_size | small | PASS | 390: height 361.3->357.1; headingStyles.fontSize 22px->18px / 1440: height 214.5->206.1; headingStyles.fontSize 34px->26px |
| icon-features | heading_size | large | PASS | 390: height 361.3->367.6; headingStyles.fontSize 22px->28px / 1440: height 214.5->225; headingStyles.fontSize 34px->44px |
| icon-features | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| image-banner | heading | probe-text | PASS | 390: headingStyles.width 250.328px->155.125px; text changed / 1440: headingStyles.width 393.375px->243.766px; text changed |
| image-banner | text | probe-text | PASS | 390: text changed / 1440: text changed |
| image-banner | button_label | probe-text | PASS | 390: text changed / 1440: text changed |
| image-banner | button_link | /collections/all | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | secondary_label | probe-text | PASS | 390: text changed / 1440: text changed |
| image-banner | secondary_link | /collections/all | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | overlay_strength | 90 | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | content_position | top_left | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | content_position | top_center | PASS | 390: headingStyles.textAlign start->center / 1440: headingStyles.textAlign start->center |
| image-banner | content_position | center | PASS | 390: headingStyles.textAlign start->center / 1440: headingStyles.textAlign start->center |
| image-banner | content_position | bottom_center | PASS | 390: headingStyles.textAlign start->center / 1440: headingStyles.textAlign start->center |
| image-banner | padding_top | 120 | PASS | 390: innerStyles.marginTop 0px->40px / 1440: innerStyles.marginTop 0px->120px |
| image-banner | padding_bottom | 120 | PASS | 390: innerStyles.marginBottom 0px->40px / 1440: innerStyles.marginBottom 0px->120px |
| image-banner | mobile_spacing | compact | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | mobile_spacing | none | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | mobile_spacing | desktop | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | section_width | full | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | heading_size | small | PASS | 390: headingStyles.width 250.328px->160.922px; headingStyles.fontSize 28px->18px / 1440: headingStyles.width 393.375px->232.453px; headingStyles.fontSize 44px->26px |
| image-banner | heading_size | large | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-banner | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| image-gallery | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| image-gallery | enable_zoom | false | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-gallery | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 595.4->1436.5; gridStyles.gridTemplateColumns 389.328px 389.328px 389.344px->592px 592px; mediaStyles.width 389.328px->592px |
| image-gallery | columns_desktop | 4 | PASS | 390: dom/html changed / 1440: height 595.4->494.1; gridStyles.gridTemplateColumns 389.328px 389.328px 389.344px->288px 288px 288px 288px; mediaStyles.width 389.328px->288px |
| image-gallery | mobile_layout | slideshow | PASS | 390: height 522.5->414; gridStyles.gridTemplateColumns 171px 171px->23.375px 23.3906px 279.234px; gridStyles.overflowX visible->auto / 1440: dom/html changed |
| image-gallery | image_shape | original | PASS | 390: mediaStyles.aspectRatio 1 / 1->auto / 1440: mediaStyles.aspectRatio 1 / 1->auto |
| image-gallery | image_shape | portrait | PASS | 390: height 522.5->608; mediaRatio 1->0.8; mediaStyles.aspectRatio 1 / 1->4 / 5 / 1440: height 595.4->692.8; mediaRatio 1->0.8; mediaStyles.aspectRatio 1 / 1->4 / 5 |
| image-gallery | image_shape | landscape | PASS | 390: height 522.5->437; mediaRatio 1->1.333; mediaStyles.aspectRatio 1 / 1->4 / 3 / 1440: height 595.4->498.1; mediaRatio 1->1.333; mediaStyles.aspectRatio 1 / 1->4 / 3 |
| image-gallery | image_shape | wide | PASS | 390: height 522.5->372.8; mediaRatio 1->1.778; mediaStyles.aspectRatio 1 / 1->16 / 9 / 1440: height 595.4->425.1; mediaRatio 1->1.778; mediaStyles.aspectRatio 1 / 1->16 / 9 |
| image-gallery | image_shape_mobile | original | PASS | 390: mediaStyles.aspectRatio 1 / 1->auto / 1440: dom/html changed |
| image-gallery | image_shape_mobile | square | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-gallery | image_shape_mobile | portrait | PASS | 390: height 522.5->608; mediaRatio 1->0.8; mediaStyles.aspectRatio 1 / 1->4 / 5 / 1440: dom/html changed |
| image-gallery | image_shape_mobile | landscape | PASS | 390: height 522.5->437; mediaRatio 1->1.333; mediaStyles.aspectRatio 1 / 1->4 / 3 / 1440: dom/html changed |
| image-gallery | image_shape_mobile | wide | PASS | 390: height 522.5->372.8; mediaRatio 1->1.778; mediaStyles.aspectRatio 1 / 1->16 / 9 / 1440: dom/html changed |
| image-gallery | padding_top | 120 | PASS | 390: height 522.5->529.5; innerStyles.paddingTop 33px->40px / 1440: height 595.4->655.4; innerStyles.paddingTop 60px->120px |
| image-gallery | padding_top | 0 | PASS | 390: height 522.5->489.5; innerStyles.paddingTop 33px->0px / 1440: height 595.4->535.4; innerStyles.paddingTop 60px->0px |
| image-gallery | padding_bottom | 120 | PASS | 390: height 522.5->529.5; innerStyles.paddingBottom 33px->40px / 1440: height 595.4->655.4; innerStyles.paddingBottom 60px->120px |
| image-gallery | padding_bottom | 0 | PASS | 390: height 522.5->489.5; innerStyles.paddingBottom 33px->0px / 1440: height 595.4->535.4; innerStyles.paddingBottom 60px->0px |
| image-gallery | mobile_spacing | compact | PASS | 390: height 522.5->498.5; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| image-gallery | mobile_spacing | none | PASS | 390: height 522.5->456.5; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| image-gallery | mobile_spacing | desktop | PASS | 390: height 522.5->576.5; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| image-gallery | section_width | full | PASS | 390: dom/html changed / 1440: height 595.4->648.8; headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px |
| image-gallery | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| image-gallery | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| image-gallery | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| image-gallery | heading_size | small | PASS | 390: height 522.5->518.3; headingStyles.fontSize 22px->18px / 1440: height 595.4->587; headingStyles.fontSize 34px->26px |
| image-gallery | heading_size | large | PASS | 390: height 522.5->528.8; headingStyles.fontSize 22px->28px / 1440: height 595.4->605.9; headingStyles.fontSize 34px->44px |
| image-gallery | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| image-with-text | image_shape | original | PASS | 390: height 448.8->538.3; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: height 558->704; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto |
| image-with-text | image_shape | square | PASS | 390: height 448.8->538.3; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: height 558->704; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 |
| image-with-text | image_shape | portrait | PASS | 390: height 448.8->627.8; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: height 558->850; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 |
| image-with-text | image_shape | wide | PASS | 390: height 448.8->381.7; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: height 558->448.5; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 |
| image-with-text | image_shape_mobile | original | PASS | 390: height 448.8->538.3; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: dom/html changed |
| image-with-text | image_shape_mobile | square | PASS | 390: height 448.8->538.3; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: dom/html changed |
| image-with-text | image_shape_mobile | portrait | PASS | 390: height 448.8->627.8; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: dom/html changed |
| image-with-text | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-with-text | image_shape_mobile | wide | PASS | 390: height 448.8->381.7; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: dom/html changed |
| image-with-text | image_side | end | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-with-text | padding_top | 120 | PASS | 390: height 448.8->455.8; innerStyles.paddingTop 33px->40px / 1440: height 558->618; innerStyles.paddingTop 60px->120px |
| image-with-text | padding_top | 0 | PASS | 390: height 448.8->415.8; innerStyles.paddingTop 33px->0px / 1440: height 558->498; innerStyles.paddingTop 60px->0px |
| image-with-text | padding_bottom | 120 | PASS | 390: height 448.8->455.8; innerStyles.paddingBottom 33px->40px / 1440: height 558->618; innerStyles.paddingBottom 60px->120px |
| image-with-text | padding_bottom | 0 | PASS | 390: height 448.8->415.8; innerStyles.paddingBottom 33px->0px / 1440: height 558->498; innerStyles.paddingBottom 60px->0px |
| image-with-text | mobile_spacing | compact | PASS | 390: height 448.8->424.8; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| image-with-text | mobile_spacing | none | PASS | 390: height 448.8->382.8; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| image-with-text | mobile_spacing | desktop | PASS | 390: height 448.8->502.8; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| image-with-text | section_width | full | PASS | 390: dom/html changed / 1440: height 558->618; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 584px 584px->664px 664px |
| image-with-text | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| image-with-text | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| image-with-text | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| logo-list | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| logo-list | padding_top | 120 | PASS | 390: height 257.1->264.1; innerStyles.paddingTop 33px->40px; gridStyles.paddingTop 33px->40px / 1440: height 243.7->303.7; innerStyles.paddingTop 60px->120px; gridStyles.paddingTop 60px->120px |
| logo-list | padding_top | 0 | PASS | 390: height 257.1->224.1; innerStyles.paddingTop 33px->0px; gridStyles.paddingTop 33px->0px / 1440: height 243.7->183.7; innerStyles.paddingTop 60px->0px; gridStyles.paddingTop 60px->0px |
| logo-list | padding_bottom | 120 | PASS | 390: height 257.1->264.1; innerStyles.paddingBottom 33px->40px; gridStyles.paddingBottom 33px->40px / 1440: height 243.7->303.7; innerStyles.paddingBottom 60px->120px; gridStyles.paddingBottom 60px->120px |
| logo-list | padding_bottom | 0 | PASS | 390: height 257.1->224.1; innerStyles.paddingBottom 33px->0px; gridStyles.paddingBottom 33px->0px / 1440: height 243.7->183.7; innerStyles.paddingBottom 60px->0px; gridStyles.paddingBottom 60px->0px |
| logo-list | mobile_spacing | compact | PASS | 390: height 257.1->233.1; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| logo-list | mobile_spacing | none | PASS | 390: height 257.1->191.1; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| logo-list | mobile_spacing | desktop | PASS | 390: height 257.1->311.1; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| logo-list | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 1200px->1360px |
| logo-list | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218); gridStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218); gridStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| logo-list | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| logo-list | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| logo-list | heading_size | small | PASS | 390: height 257.1->252.9; headingStyles.fontSize 22px->18px / 1440: height 243.7->235.3; headingStyles.fontSize 34px->26px |
| logo-list | heading_size | large | PASS | 390: height 257.1->263.4; headingStyles.fontSize 22px->28px / 1440: height 243.7->254.2; headingStyles.fontSize 34px->44px |
| logo-list | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| map | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| map | address | probe-richtext | PASS | 390: text changed / 1440: text changed |
| map | hours | probe-richtext | PASS | 390: text changed / 1440: text changed |
| map | directions_label | probe-text | PASS | 390: text changed / 1440: text changed |
| map | directions_link | /collections/all | PASS | 390: dom/html changed / 1440: dom/html changed |
| map | image_shape | original | PASS | 390: height 522.7->612.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: height 615.1->780.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto |
| map | image_shape | square | PASS | 390: height 522.7->612.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: height 615.1->780.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 |
| map | image_shape | portrait | PASS | 390: height 522.7->701.7; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: height 615.1->945.2; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 |
| map | image_shape | wide | PASS | 390: height 522.7->455.5; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: height 615.1->491.3; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 |
| map | image_shape_mobile | original | PASS | 390: height 522.7->612.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: dom/html changed |
| map | image_shape_mobile | square | PASS | 390: height 522.7->612.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: dom/html changed |
| map | image_shape_mobile | portrait | PASS | 390: height 522.7->701.7; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: dom/html changed |
| map | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| map | image_shape_mobile | wide | PASS | 390: height 522.7->455.5; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: dom/html changed |
| map | padding_top | 120 | PASS | 390: height 522.7->529.7; innerStyles.paddingTop 33px->40px / 1440: height 615.1->675.1; innerStyles.paddingTop 60px->120px |
| map | padding_top | 0 | PASS | 390: height 522.7->489.7; innerStyles.paddingTop 33px->0px / 1440: height 615.1->555.1; innerStyles.paddingTop 60px->0px |
| map | padding_bottom | 120 | PASS | 390: height 522.7->529.7; innerStyles.paddingBottom 33px->40px / 1440: height 615.1->675.1; innerStyles.paddingBottom 60px->120px |
| map | padding_bottom | 0 | PASS | 390: height 522.7->489.7; innerStyles.paddingBottom 33px->0px / 1440: height 615.1->555.1; innerStyles.paddingBottom 60px->0px |
| map | mobile_spacing | compact | PASS | 390: height 522.7->498.7; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| map | mobile_spacing | none | PASS | 390: height 522.7->456.7; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| map | mobile_spacing | desktop | PASS | 390: height 522.7->576.7; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| map | section_width | full | PASS | 390: dom/html changed / 1440: height 615.1->682.9; headingStyles.width 507.828px->577.391px; gridStyles.width 1200px->1360px |
| map | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| map | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| map | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| map | heading_size | small | PASS | 390: height 522.7->518.5; headingStyles.fontSize 22px->18px / 1440: headingStyles.fontSize 34px->26px |
| map | heading_size | large | PASS | 390: height 522.7->529; headingStyles.fontSize 22px->28px / 1440: headingStyles.fontSize 34px->44px |
| map | heading_align | center | PASS | 390: headingStyles.width 358px->156.828px; headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.width 507.828px->242.359px; headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| multicolumn | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| multicolumn | mobile_layout | slideshow | PASS | 390: height 161.1->113.1; gridStyles.paddingInlineStart 0px->16px; gridStyles.paddingInlineEnd 0px->16px / 1440: dom/html changed |
| multicolumn | columns_desktop | 6 | PASS | 390: dom/html changed / 1440: gridStyles.gridTemplateColumns 384px 384px 384px->180px 180px 180px 180px 180px 180px |
| multicolumn | padding_top | 120 | PASS | 390: height 161.1->168.1; innerStyles.paddingTop 33px->40px / 1440: height 179.7->239.7; innerStyles.paddingTop 60px->120px |
| multicolumn | padding_top | 0 | PASS | 390: height 161.1->128.1; innerStyles.paddingTop 33px->0px / 1440: height 179.7->119.7; innerStyles.paddingTop 60px->0px |
| multicolumn | padding_bottom | 120 | PASS | 390: height 161.1->168.1; innerStyles.paddingBottom 33px->40px / 1440: height 179.7->239.7; innerStyles.paddingBottom 60px->120px |
| multicolumn | padding_bottom | 0 | PASS | 390: height 161.1->128.1; innerStyles.paddingBottom 33px->0px / 1440: height 179.7->119.7; innerStyles.paddingBottom 60px->0px |
| multicolumn | mobile_spacing | compact | PASS | 390: height 161.1->137.1; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| multicolumn | mobile_spacing | none | PASS | 390: height 161.1->95.1; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| multicolumn | mobile_spacing | desktop | PASS | 390: height 161.1->215.1; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| multicolumn | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 384px 384px 384px->437.328px 437.328px 437.344px |
| multicolumn | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| multicolumn | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| multicolumn | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| multicolumn | heading_size | small | PASS | 390: dom/html changed / 1440: dom/html changed |
| multicolumn | heading_size | large | PASS | 390: dom/html changed / 1440: dom/html changed |
| multicolumn | heading_align | center | PASS | 390: dom/html changed / 1440: dom/html changed |
| newsletter | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| newsletter | text | probe-richtext | PASS | 390: height 209.1->249.9; text changed / 1440: height 212.9->258.5; text changed |
| newsletter | padding_top | 120 | PASS | 390: height 209.1->216.1; innerStyles.paddingTop 33px->40px / 1440: height 212.9->272.9; innerStyles.paddingTop 60px->120px |
| newsletter | padding_top | 0 | PASS | 390: height 209.1->176.1; innerStyles.paddingTop 33px->0px / 1440: height 212.9->152.9; innerStyles.paddingTop 60px->0px |
| newsletter | padding_bottom | 120 | PASS | 390: height 209.1->216.1; innerStyles.paddingBottom 33px->40px / 1440: height 212.9->272.9; innerStyles.paddingBottom 60px->120px |
| newsletter | padding_bottom | 0 | PASS | 390: height 209.1->176.1; innerStyles.paddingBottom 33px->0px / 1440: height 212.9->152.9; innerStyles.paddingBottom 60px->0px |
| newsletter | mobile_spacing | compact | PASS | 390: height 209.1->185.1; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| newsletter | mobile_spacing | none | PASS | 390: height 209.1->143.1; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| newsletter | mobile_spacing | desktop | PASS | 390: height 209.1->263.1; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| newsletter | section_width | full | PASS | 390: dom/html changed / 1440: dom/html changed |
| newsletter | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| newsletter | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| newsletter | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| newsletter | heading_size | small | PASS | 390: height 209.1->204.9; headingStyles.fontSize 22px->18px / 1440: height 212.9->204.5; headingStyles.fontSize 34px->26px |
| newsletter | heading_size | large | PASS | 390: height 209.1->215.4; headingStyles.fontSize 22px->28px / 1440: height 212.9->223.4; headingStyles.fontSize 34px->44px |
| newsletter | heading_align | center | PASS | 390: headingStyles.justifyContent normal->center / 1440: headingStyles.justifyContent normal->center |
| product-tabs | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| product-tabs | products_to_show | 8 | PASS | 390: height 778.5->1329.7 / 1440: height 699.7->1104.3 |
| product-tabs | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 699.7->1680.3; gridStyles.gridTemplateColumns 288px 288px 288px 288px->592px 592px; mediaStyles.width 288px->592px |
| product-tabs | columns_desktop | 3 | PASS | 390: dom/html changed / 1440: height 699.7->1274.9; gridStyles.gridTemplateColumns 288px 288px 288px 288px->389.328px 389.328px 389.344px; mediaStyles.width 288px->389.328px |
| product-tabs | mobile_layout | slideshow | PASS | 390: height 778.5->733.5; mediaRatio 1->0; gridStyles.gridTemplateColumns 171px 171px->0px 0px 279.234px 279.234px / 1440: dom/html changed |
| product-tabs | image_shape | original | PASS | 390: dom/html changed / 1440: dom/html changed |
| product-tabs | image_shape | portrait | PASS | 390: height 778.5->864; mediaRatio 1->0.8; mediaStyles.aspectRatio 1 / 1->4 / 5 / 1440: height 699.7->771.7; mediaRatio 1->0.8; mediaStyles.aspectRatio 1 / 1->4 / 5 |
| product-tabs | image_shape | landscape | PASS | 390: height 778.5->693; mediaRatio 1->1.333; mediaStyles.aspectRatio 1 / 1->4 / 3 / 1440: height 699.7->627.7; mediaRatio 1->1.333; mediaStyles.aspectRatio 1 / 1->4 / 3 |
| product-tabs | image_shape | wide | PASS | 390: height 778.5->628.9; mediaRatio 1->1.778; mediaStyles.aspectRatio 1 / 1->16 / 9 / 1440: height 699.7->573.7; mediaRatio 1->1.778; mediaStyles.aspectRatio 1 / 1->16 / 9 |
| product-tabs | image_shape_mobile | original | PASS | 390: dom/html changed / 1440: dom/html changed |
| product-tabs | image_shape_mobile | square | PASS | 390: dom/html changed / 1440: dom/html changed |
| product-tabs | image_shape_mobile | portrait | PASS | 390: dom/html changed / 1440: dom/html changed |
| product-tabs | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| product-tabs | image_shape_mobile | wide | PASS | 390: dom/html changed / 1440: dom/html changed |
| product-tabs | padding_top | 120 | PASS | 390: height 778.5->785.5; innerStyles.paddingTop 33px->40px / 1440: height 699.7->759.7; innerStyles.paddingTop 60px->120px |
| product-tabs | padding_top | 0 | PASS | 390: height 778.5->745.5; innerStyles.paddingTop 33px->0px / 1440: height 699.7->639.7; innerStyles.paddingTop 60px->0px |
| product-tabs | padding_bottom | 120 | PASS | 390: height 778.5->785.5; innerStyles.paddingBottom 33px->40px / 1440: height 699.7->759.7; innerStyles.paddingBottom 60px->120px |
| product-tabs | padding_bottom | 0 | PASS | 390: height 778.5->745.5; innerStyles.paddingBottom 33px->0px / 1440: height 699.7->639.7; innerStyles.paddingBottom 60px->0px |
| product-tabs | mobile_spacing | compact | PASS | 390: height 778.5->754.5; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| product-tabs | mobile_spacing | none | PASS | 390: height 778.5->712.5; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| product-tabs | mobile_spacing | desktop | PASS | 390: height 778.5->832.5; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| product-tabs | section_width | full | PASS | 390: dom/html changed / 1440: height 699.7->739.7; headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px |
| product-tabs | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| product-tabs | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| product-tabs | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| product-tabs | heading_size | small | PASS | 390: height 778.5->774.3; headingStyles.fontSize 22px->18px / 1440: height 699.7->691.3; headingStyles.fontSize 34px->26px |
| product-tabs | heading_size | large | PASS | 390: height 778.5->784.8; headingStyles.fontSize 22px->28px / 1440: height 699.7->710.2; headingStyles.fontSize 34px->44px |
| product-tabs | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| project-cards | heading | probe-text | PASS | 390: headingStyles.width 126.969px->121.891px; text changed / 1440: headingStyles.width 196.219px->188.375px; text changed |
| project-cards | post_limit | 8 | PASS | 390: height 1067.3->2704.8; text changed / 1440: height 505.6->1199.6; text changed |
| project-cards | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 505.6->1158.6; gridStyles.gridTemplateColumns 384px 384px 384px->588px 588px; mediaStyles.width 384px->588px |
| project-cards | columns_desktop | 4 | PASS | 390: dom/html changed / 1440: height 505.6->429.1; gridStyles.gridTemplateColumns 384px 384px 384px->282px 282px 282px 282px; mediaStyles.width 384px->282px |
| project-cards | mobile_layout | slideshow | PASS | 390: height 1067.3->511.8; mediaRatio 1.333->0; gridStyles.paddingInlineStart 0px->16px / 1440: dom/html changed |
| project-cards | image_shape | original | PASS | 390: height 1067.3->1335.8; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: height 505.6->601.6; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto |
| project-cards | image_shape | square | PASS | 390: height 1067.3->1335.8; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: height 505.6->601.6; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 |
| project-cards | image_shape | portrait | PASS | 390: height 1067.3->1604.3; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: height 505.6->697.6; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 |
| project-cards | image_shape | wide | PASS | 390: height 1067.3->865.9; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: height 505.6->433.6; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 |
| project-cards | image_shape_mobile | original | PASS | 390: height 1067.3->1335.8; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: dom/html changed |
| project-cards | image_shape_mobile | square | PASS | 390: height 1067.3->1335.8; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: dom/html changed |
| project-cards | image_shape_mobile | portrait | PASS | 390: height 1067.3->1604.3; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: dom/html changed |
| project-cards | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| project-cards | image_shape_mobile | wide | PASS | 390: height 1067.3->865.9; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: dom/html changed |
| project-cards | padding_top | 120 | PASS | 390: height 1067.3->1074.3; innerStyles.paddingTop 33px->40px / 1440: height 505.6->565.6; innerStyles.paddingTop 60px->120px |
| project-cards | padding_top | 0 | PASS | 390: height 1067.3->1034.3; innerStyles.paddingTop 33px->0px / 1440: height 505.6->445.6; innerStyles.paddingTop 60px->0px |
| project-cards | padding_bottom | 120 | PASS | 390: height 1067.3->1074.3; innerStyles.paddingBottom 33px->40px / 1440: height 505.6->565.6; innerStyles.paddingBottom 60px->120px |
| project-cards | padding_bottom | 0 | PASS | 390: height 1067.3->1034.3; innerStyles.paddingBottom 33px->0px / 1440: height 505.6->445.6; innerStyles.paddingBottom 60px->0px |
| project-cards | mobile_spacing | compact | PASS | 390: height 1067.3->1043.3; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| project-cards | mobile_spacing | none | PASS | 390: height 1067.3->1001.3; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| project-cards | mobile_spacing | desktop | PASS | 390: height 1067.3->1121.3; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| project-cards | section_width | full | PASS | 390: dom/html changed / 1440: height 505.6->545.6; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 384px 384px 384px->437.328px 437.328px 437.344px |
| project-cards | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| project-cards | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| project-cards | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| project-cards | heading_size | small | PASS | 390: height 1067.3->1065.3; headingStyles.width 126.969px->103.891px; headingStyles.fontSize 22px->18px / 1440: height 505.6->498.6; headingStyles.width 196.219px->150.047px; headingStyles.fontSize 34px->26px |
| project-cards | heading_size | large | PASS | 390: height 1067.3->1072.3; headingStyles.width 126.969px->161.594px; headingStyles.fontSize 22px->28px / 1440: height 505.6->514.6; headingStyles.width 196.219px->253.938px; headingStyles.fontSize 34px->44px |
| project-cards | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| project-guide | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| project-guide | intro | probe-richtext | PASS | 390: text changed / 1440: text changed |
| project-guide | skill_level | probe-text | PASS | 390: text changed / 1440: text changed |
| project-guide | estimated_time | probe-text | PASS | 390: text changed / 1440: text changed |
| project-guide | enable_calculator | true | PASS | 390: height 870.4->1167.3; gridStyles.width 316px->282px; gridStyles.display flex->grid / 1440: height 564.8->821; gridStyles.width 455.031px->421.031px; gridStyles.display flex->grid |
| project-guide | padding_top | 120 | PASS | 390: height 870.4->877.4; innerStyles.paddingTop 33px->40px / 1440: height 564.8->624.8; innerStyles.paddingTop 60px->120px |
| project-guide | padding_top | 0 | PASS | 390: height 870.4->837.4; innerStyles.paddingTop 33px->0px / 1440: height 564.8->504.8; innerStyles.paddingTop 60px->0px |
| project-guide | padding_bottom | 120 | PASS | 390: height 870.4->877.4; innerStyles.paddingBottom 33px->40px / 1440: height 564.8->624.8; innerStyles.paddingBottom 60px->120px |
| project-guide | padding_bottom | 0 | PASS | 390: height 870.4->837.4; innerStyles.paddingBottom 33px->0px / 1440: height 564.8->504.8; innerStyles.paddingBottom 60px->0px |
| project-guide | mobile_spacing | compact | PASS | 390: height 870.4->846.4; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| project-guide | mobile_spacing | none | PASS | 390: height 870.4->804.4; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| project-guide | mobile_spacing | desktop | PASS | 390: height 870.4->924.4; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| project-guide | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 1200px->1360px; gridStyles.width 455.031px->523.109px |
| project-guide | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| project-guide | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| project-guide | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| project-guide | heading_size | small | PASS | 390: height 870.4->866.2; headingStyles.fontSize 22px->18px / 1440: height 564.8->556.4; headingStyles.fontSize 34px->26px |
| project-guide | heading_size | large | PASS | 390: height 870.4->876.7; headingStyles.fontSize 22px->28px / 1440: height 564.8->575.3; headingStyles.fontSize 34px->44px |
| project-guide | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| project-kit | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| project-kit | padding_top | 120 | PASS | 390: height 434->441; innerStyles.paddingTop 33px->40px / 1440: height 448.4->508.4; innerStyles.paddingTop 60px->120px |
| project-kit | padding_top | 0 | PASS | 390: height 434->401; innerStyles.paddingTop 33px->0px / 1440: height 448.4->388.4; innerStyles.paddingTop 60px->0px |
| project-kit | padding_bottom | 120 | PASS | 390: height 434->441; innerStyles.paddingBottom 33px->40px / 1440: height 448.4->508.4; innerStyles.paddingBottom 60px->120px |
| project-kit | padding_bottom | 0 | PASS | 390: height 434->401; innerStyles.paddingBottom 33px->0px / 1440: height 448.4->388.4; innerStyles.paddingBottom 60px->0px |
| project-kit | mobile_spacing | compact | PASS | 390: height 434->410; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| project-kit | mobile_spacing | none | PASS | 390: height 434->368; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| project-kit | mobile_spacing | desktop | PASS | 390: height 434->488; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| project-kit | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px |
| project-kit | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| project-kit | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| project-kit | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| project-kit | heading_size | small | PASS | 390: height 434->429.8; headingStyles.fontSize 22px->18px / 1440: height 448.4->440; headingStyles.fontSize 34px->26px |
| project-kit | heading_size | large | PASS | 390: height 434->440.3; headingStyles.fontSize 22px->28px / 1440: height 448.4->458.9; headingStyles.fontSize 34px->44px |
| project-kit | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| promo-tiles | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| promo-tiles | columns_desktop | 3 | PASS | 390: dom/html changed / 1440: height 716.2->563.2; gridStyles.gridTemplateColumns 588px 588px->384px 384px 384px; mediaStyles.width 588px->384px |
| promo-tiles | columns_desktop | 4 | PASS | 390: dom/html changed / 1440: height 716.2->486.7; gridStyles.gridTemplateColumns 588px 588px->282px 282px 282px 282px; mediaStyles.width 588px->282px |
| promo-tiles | mobile_layout | slideshow | PASS | 390: height 844->403.5; mediaRatio 1.333->1.334; gridStyles.paddingInlineStart 0px->16px / 1440: dom/html changed |
| promo-tiles | image_shape | original | PASS | 390: height 844->1023; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: height 716.2->863.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto |
| promo-tiles | image_shape | square | PASS | 390: height 844->1023; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: height 716.2->863.2; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 |
| promo-tiles | image_shape | portrait | PASS | 390: height 844->1202; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: height 716.2->1010.2; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 |
| promo-tiles | image_shape | wide | PASS | 390: height 844->709.8; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: height 716.2->605.9; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 |
| promo-tiles | image_shape_mobile | original | PASS | 390: height 844->1023; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->auto / 1440: dom/html changed |
| promo-tiles | image_shape_mobile | square | PASS | 390: height 844->1023; mediaRatio 1.333->1; mediaStyles.aspectRatio 4 / 3->1 / 1 / 1440: dom/html changed |
| promo-tiles | image_shape_mobile | portrait | PASS | 390: height 844->1202; mediaRatio 1.333->0.8; mediaStyles.aspectRatio 4 / 3->4 / 5 / 1440: dom/html changed |
| promo-tiles | image_shape_mobile | landscape | PASS | 390: dom/html changed / 1440: dom/html changed |
| promo-tiles | image_shape_mobile | wide | PASS | 390: height 844->709.8; mediaRatio 1.333->1.778; mediaStyles.aspectRatio 4 / 3->16 / 9 / 1440: dom/html changed |
| promo-tiles | padding_top | 120 | PASS | 390: height 844->851; innerStyles.paddingTop 33px->40px / 1440: height 716.2->776.2; innerStyles.paddingTop 60px->120px |
| promo-tiles | padding_top | 0 | PASS | 390: height 844->811; innerStyles.paddingTop 33px->0px / 1440: height 716.2->656.2; innerStyles.paddingTop 60px->0px |
| promo-tiles | padding_bottom | 120 | PASS | 390: height 844->851; innerStyles.paddingBottom 33px->40px / 1440: height 716.2->776.2; innerStyles.paddingBottom 60px->120px |
| promo-tiles | padding_bottom | 0 | PASS | 390: height 844->811; innerStyles.paddingBottom 33px->0px / 1440: height 716.2->656.2; innerStyles.paddingBottom 60px->0px |
| promo-tiles | mobile_spacing | compact | PASS | 390: height 844->820; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| promo-tiles | mobile_spacing | none | PASS | 390: height 844->778; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| promo-tiles | mobile_spacing | desktop | PASS | 390: height 844->898; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| promo-tiles | section_width | full | PASS | 390: dom/html changed / 1440: height 716.2->776.2; headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px |
| promo-tiles | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| promo-tiles | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| promo-tiles | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| promo-tiles | heading_size | small | PASS | 390: height 844->839.8; headingStyles.fontSize 22px->18px / 1440: height 716.2->707.8; headingStyles.fontSize 34px->26px |
| promo-tiles | heading_size | large | PASS | 390: height 844->850.3; headingStyles.fontSize 22px->28px / 1440: height 716.2->726.7; headingStyles.fontSize 34px->44px |
| promo-tiles | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| quick-order-list | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| quick-order-list | show_image | false | PASS | 390: height 673.5->672.6; mediaRatio 1->0; imgs changed / 1440: mediaRatio 1->0; imgs changed; text changed |
| quick-order-list | show_sku | false | PASS | 390: height 673.5->655.6; text changed / 1440: text changed |
| quick-order-list | padding_top | 120 | PASS | 390: height 673.5->680.5; innerStyles.paddingTop 33px->40px / 1440: height 635.8->695.8; innerStyles.paddingTop 60px->120px |
| quick-order-list | padding_top | 0 | PASS | 390: height 673.5->640.5; innerStyles.paddingTop 33px->0px / 1440: height 635.8->575.8; innerStyles.paddingTop 60px->0px |
| quick-order-list | padding_bottom | 120 | PASS | 390: height 673.5->680.5; innerStyles.paddingBottom 33px->40px / 1440: height 635.8->695.8; innerStyles.paddingBottom 60px->120px |
| quick-order-list | padding_bottom | 0 | PASS | 390: height 673.5->640.5; innerStyles.paddingBottom 33px->0px / 1440: height 635.8->575.8; innerStyles.paddingBottom 60px->0px |
| quick-order-list | mobile_spacing | compact | PASS | 390: height 673.5->649.5; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| quick-order-list | mobile_spacing | none | PASS | 390: height 673.5->607.5; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| quick-order-list | mobile_spacing | desktop | PASS | 390: height 673.5->727.5; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| quick-order-list | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 1200px->1360px |
| quick-order-list | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| quick-order-list | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| quick-order-list | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| quick-order-list | heading_size | small | PASS | 390: height 673.5->669.3; headingStyles.fontSize 22px->18px / 1440: height 635.8->627.4; headingStyles.fontSize 34px->26px |
| quick-order-list | heading_size | large | PASS | 390: height 673.5->679.8; headingStyles.fontSize 22px->28px / 1440: height 635.8->646.3; headingStyles.fontSize 34px->44px |
| quick-order-list | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| recently-viewed | heading | probe-text | PASS | 390: headingStyles.width 133.156px->121.891px; text changed / 1440: headingStyles.width 205.781px->188.375px; text changed |
| recently-viewed | products_to_show | 8 | PASS | 390: dom/html changed / 1440: dom/html changed |
| recently-viewed | padding_top | 120 | PASS | 390: dom/html changed / 1440: dom/html changed |
| recently-viewed | padding_top | 0 | PASS | 390: dom/html changed / 1440: dom/html changed |
| recently-viewed | padding_bottom | 120 | PASS | 390: dom/html changed / 1440: dom/html changed |
| recently-viewed | padding_bottom | 0 | PASS | 390: dom/html changed / 1440: dom/html changed |
| recently-viewed | mobile_spacing | compact | PASS | 390: height 371.2->347.2; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| recently-viewed | mobile_spacing | none | PASS | 390: height 371.2->305.2; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| recently-viewed | mobile_spacing | desktop | PASS | 390: height 371.2->425.2; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| recently-viewed | section_width | full | PASS | 390: dom/html changed / 1440: height 540.2->580.2; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 285px 285px 285px 285px->325px 325px 325px 325px |
| recently-viewed | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| recently-viewed | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| recently-viewed | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| recently-viewed | heading_size | small | PASS | 390: headingStyles.width 133.156px->108.938px; headingStyles.fontSize 22px->18px / 1440: height 540.2->533.6; headingStyles.width 205.781px->157.359px; headingStyles.fontSize 34px->26px |
| recently-viewed | heading_size | large | PASS | 390: height 371.2->372.5; headingStyles.width 133.156px->169.469px; headingStyles.fontSize 22px->28px / 1440: height 540.2->549.2; headingStyles.width 205.781px->266.297px; headingStyles.fontSize 34px->44px |
| recently-viewed | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| rich-text | text_alignment | center | PASS | 390: headingStyles.textAlign start->center / 1440: headingStyles.textAlign start->center |
| rich-text | padding_top | 120 | PASS | 390: height 156.3->163.3; innerStyles.paddingTop 33px->40px / 1440: height 197.3->257.3; innerStyles.paddingTop 60px->120px |
| rich-text | padding_top | 0 | PASS | 390: height 156.3->123.3; innerStyles.paddingTop 33px->0px / 1440: height 197.3->137.3; innerStyles.paddingTop 60px->0px |
| rich-text | padding_bottom | 120 | PASS | 390: height 156.3->163.3; innerStyles.paddingBottom 33px->40px / 1440: height 197.3->257.3; innerStyles.paddingBottom 60px->120px |
| rich-text | padding_bottom | 0 | PASS | 390: height 156.3->123.3; innerStyles.paddingBottom 33px->0px / 1440: height 197.3->137.3; innerStyles.paddingBottom 60px->0px |
| rich-text | mobile_spacing | compact | PASS | 390: height 156.3->132.3; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| rich-text | mobile_spacing | none | PASS | 390: height 156.3->90.3; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| rich-text | mobile_spacing | desktop | PASS | 390: height 156.3->210.3; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| rich-text | section_width | full | PASS | 390: dom/html changed / 1440: dom/html changed |
| rich-text | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| rich-text | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| rich-text | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| scrolling-text | speed | 60 | PASS | 390: dom/html changed / 1440: dom/html changed |
| scrolling-text | padding_top | 120 | PASS | 390: height 78->102; innerStyles.paddingTop 16px->40px / 1440: height 78->182; innerStyles.paddingTop 16px->120px |
| scrolling-text | padding_top | 0 | PASS | 390: height 78->62; innerStyles.paddingTop 16px->0px / 1440: height 78->62; innerStyles.paddingTop 16px->0px |
| scrolling-text | padding_bottom | 120 | PASS | 390: height 78->102; innerStyles.paddingBottom 16px->40px / 1440: height 78->182; innerStyles.paddingBottom 16px->120px |
| scrolling-text | padding_bottom | 0 | PASS | 390: height 78->62; innerStyles.paddingBottom 16px->0px / 1440: height 78->62; innerStyles.paddingBottom 16px->0px |
| scrolling-text | mobile_spacing | compact | PASS | 390: dom/html changed / 1440: dom/html changed |
| scrolling-text | mobile_spacing | none | PASS | 390: height 78->46; innerStyles.paddingTop 16px->0px; innerStyles.paddingBottom 16px->0px / 1440: dom/html changed |
| scrolling-text | mobile_spacing | desktop | PASS | 390: dom/html changed / 1440: dom/html changed |
| scrolling-text | section_width | page | PASS | 390: dom/html changed / 1440: dom/html changed |
| scrolling-text | color_scheme | default | PASS | 390: innerStyles.backgroundColor rgb(31, 58, 51)->rgba(0, 0, 0, 0); innerStyles.color rgb(244, 241, 235)->rgb(23, 25, 26); gridStyles.color rgb(244, 241, 235)->rgb(23, 25, 26) / 1440: innerStyles.backgroundColor rgb(31, 58, 51)->rgba(0, 0, 0, 0); innerStyles.color rgb(244, 241, 235)->rgb(23, 25, 26); gridStyles.color rgb(244, 241, 235)->rgb(23, 25, 26) |
| scrolling-text | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgb(31, 58, 51)->rgb(233, 228, 218); innerStyles.color rgb(244, 241, 235)->rgb(23, 25, 26); gridStyles.color rgb(244, 241, 235)->rgb(23, 25, 26) / 1440: innerStyles.backgroundColor rgb(31, 58, 51)->rgb(233, 228, 218); innerStyles.color rgb(244, 241, 235)->rgb(23, 25, 26); gridStyles.color rgb(244, 241, 235)->rgb(23, 25, 26) |
| scrolling-text | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgb(31, 58, 51)->rgb(23, 25, 26) / 1440: innerStyles.backgroundColor rgb(31, 58, 51)->rgb(23, 25, 26) |
| shop-the-room | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| shop-the-room | padding_top | 120 | PASS | 390: height 549.6->556.6; innerStyles.paddingTop 33px->40px / 1440: height 704.9->764.9; innerStyles.paddingTop 60px->120px |
| shop-the-room | padding_top | 0 | PASS | 390: height 549.6->516.6; innerStyles.paddingTop 33px->0px / 1440: height 704.9->644.9; innerStyles.paddingTop 60px->0px |
| shop-the-room | padding_bottom | 120 | PASS | 390: height 549.6->556.6; innerStyles.paddingBottom 33px->40px / 1440: height 704.9->764.9; innerStyles.paddingBottom 60px->120px |
| shop-the-room | padding_bottom | 0 | PASS | 390: height 549.6->516.6; innerStyles.paddingBottom 33px->0px / 1440: height 704.9->644.9; innerStyles.paddingBottom 60px->0px |
| shop-the-room | mobile_spacing | compact | PASS | 390: height 549.6->525.6; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| shop-the-room | mobile_spacing | none | PASS | 390: height 549.6->483.6; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| shop-the-room | mobile_spacing | desktop | PASS | 390: height 549.6->603.6; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| shop-the-room | section_width | full | PASS | 390: dom/html changed / 1440: height 704.9->776.9; headingStyles.width 1200px->1360px; gridStyles.width 470.391px->534.406px |
| shop-the-room | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| shop-the-room | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| shop-the-room | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| shop-the-room | heading_size | small | PASS | 390: height 549.6->545.4; headingStyles.fontSize 22px->18px / 1440: height 704.9->696.5; headingStyles.fontSize 34px->26px |
| shop-the-room | heading_size | large | PASS | 390: height 549.6->555.9; headingStyles.fontSize 22px->28px / 1440: height 704.9->715.4; headingStyles.fontSize 34px->44px |
| shop-the-room | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| slideshow | autoplay | true | PASS | 390: text changed / 1440: text changed |
| slideshow | autoplay_speed | 10 | PASS | 390: dom/html changed / 1440: dom/html changed |
| slideshow | padding_top | 120 | PASS | 390: height 388->428; innerStyles.paddingTop 0px->40px; gridStyles.paddingTop 0px->40px / 1440: height 676->796; innerStyles.paddingTop 0px->120px; gridStyles.paddingTop 0px->120px |
| slideshow | padding_bottom | 120 | PASS | 390: height 388->428; innerStyles.paddingBottom 0px->40px; gridStyles.paddingBottom 0px->40px / 1440: height 676->796; innerStyles.paddingBottom 0px->120px; gridStyles.paddingBottom 0px->120px |
| slideshow | mobile_spacing | compact | PASS | 390: dom/html changed / 1440: dom/html changed |
| slideshow | mobile_spacing | none | PASS | 390: dom/html changed / 1440: dom/html changed |
| slideshow | mobile_spacing | desktop | PASS | 390: dom/html changed / 1440: dom/html changed |
| slideshow | section_width | full | PASS | 390: dom/html changed / 1440: dom/html changed |
| testimonials | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| testimonials | padding_top | 120 | PASS | 390: height 271.1->278.1; innerStyles.paddingTop 33px->40px / 1440: height 221.7->281.7; innerStyles.paddingTop 60px->120px |
| testimonials | padding_top | 0 | PASS | 390: height 271.1->238.1; innerStyles.paddingTop 33px->0px / 1440: height 221.7->161.7; innerStyles.paddingTop 60px->0px |
| testimonials | padding_bottom | 120 | PASS | 390: height 271.1->278.1; innerStyles.paddingBottom 33px->40px / 1440: height 221.7->281.7; innerStyles.paddingBottom 60px->120px |
| testimonials | padding_bottom | 0 | PASS | 390: height 271.1->238.1; innerStyles.paddingBottom 33px->0px / 1440: height 221.7->161.7; innerStyles.paddingBottom 60px->0px |
| testimonials | mobile_spacing | compact | PASS | 390: height 271.1->247.1; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| testimonials | mobile_spacing | none | PASS | 390: height 271.1->205.1; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| testimonials | mobile_spacing | desktop | PASS | 390: height 271.1->325.1; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| testimonials | section_width | full | PASS | 390: dom/html changed / 1440: headingStyles.width 1200px->1360px; gridStyles.width 1200px->1360px; gridStyles.gridTemplateColumns 386.656px 386.672px 386.656px->440px 440px 440px |
| testimonials | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| testimonials | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| testimonials | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| testimonials | heading_size | small | PASS | 390: height 271.1->266.9; headingStyles.fontSize 22px->18px / 1440: height 221.7->213.3; headingStyles.fontSize 34px->26px |
| testimonials | heading_size | large | PASS | 390: height 271.1->277.4; headingStyles.fontSize 22px->28px / 1440: height 221.7->232.2; headingStyles.fontSize 34px->44px |
| testimonials | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| video | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| video | description | probe-text | PASS | 1440: dom/html changed |
| video | padding_top | 120 | PASS | 390: height 310.5->317.5; innerStyles.paddingTop 33px->40px / 1440: height 850.7->910.7; innerStyles.paddingTop 60px->120px |
| video | padding_top | 0 | PASS | 390: height 310.5->277.5; innerStyles.paddingTop 33px->0px / 1440: height 850.7->790.7; innerStyles.paddingTop 60px->0px |
| video | padding_bottom | 120 | PASS | 390: height 310.5->317.5; innerStyles.paddingBottom 33px->40px / 1440: height 850.7->910.7; innerStyles.paddingBottom 60px->120px |
| video | padding_bottom | 0 | PASS | 390: height 310.5->277.5; innerStyles.paddingBottom 33px->0px / 1440: height 850.7->790.7; innerStyles.paddingBottom 60px->0px |
| video | mobile_spacing | compact | PASS | 390: height 310.5->286.5; innerStyles.paddingTop 33px->21px; innerStyles.paddingBottom 33px->21px / 1440: dom/html changed |
| video | mobile_spacing | none | PASS | 390: height 310.5->244.5; innerStyles.paddingTop 33px->0px; innerStyles.paddingBottom 33px->0px / 1440: dom/html changed |
| video | mobile_spacing | desktop | PASS | 390: height 310.5->364.5; innerStyles.paddingTop 33px->60px; innerStyles.paddingBottom 33px->60px / 1440: dom/html changed |
| video | section_width | full | PASS | 390: dom/html changed / 1440: height 850.7->940.7; headingStyles.width 1200px->1360px |
| video | color_scheme | soft | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(233, 228, 218) |
| video | color_scheme | dark | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(31, 58, 51); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| video | color_scheme | ink | PASS | 390: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) / 1440: innerStyles.backgroundColor rgba(0, 0, 0, 0)->rgb(23, 25, 26); innerStyles.color rgb(23, 25, 26)->rgb(244, 241, 235); headingStyles.color rgb(23, 25, 26)->rgb(244, 241, 235) |
| video | heading_size | small | PASS | 390: height 310.5->306.3; headingStyles.fontSize 22px->18px / 1440: height 850.7->842.3; headingStyles.fontSize 34px->26px |
| video | heading_size | large | PASS | 390: height 310.5->316.8; headingStyles.fontSize 22px->28px / 1440: height 850.7->861.2; headingStyles.fontSize 34px->44px |
| video | heading_align | center | PASS | 390: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center / 1440: headingStyles.textAlign start->center; headingStyles.justifyContent normal->center |
| before-after | before_image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| before-after | before_image_mobile | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| before-after | after_image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| before-after | after_image_mobile | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| featured-blog | blog | blog | NOT APPLICABLE | blog picker requires store media/reference |
| featured-collection | collection | collection | NOT APPLICABLE | collection picker requires store media/reference |
| featured-product | product | product | NOT APPLICABLE | product picker requires store media/reference |
| image-banner | image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| image-banner | image_mobile | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| image-with-text | image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| image-with-text | image_mobile | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| map | image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| map | image_mobile | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| multicolumn | image_shape | select | NOT APPLICABLE | requires merchant block image in multicolumn |
| multicolumn | image_shape_mobile | select | NOT APPLICABLE | requires merchant block image in multicolumn |
| project-cards | blog | blog | NOT APPLICABLE | blog picker requires store media/reference |
| project-cards | show_view_all | checkbox | NOT APPLICABLE | requires published article in selected blog |
| project-guide | image_shape | select | NOT APPLICABLE | requires merchant step image in project-guide |
| project-guide | image_shape_mobile | select | NOT APPLICABLE | requires merchant step image in project-guide |
| quick-order-list | product | product | NOT APPLICABLE | product picker requires store media/reference |
| shop-the-room | image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| video | cover_image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| video | video | video | NOT APPLICABLE | video picker requires store media/reference |
| video | video_url | video_url | NOT APPLICABLE | video_url picker requires store media/reference |
| announcement-bar | * | section | NOT APPLICABLE | header/footer group section |
| cart-drawer | * | section | NOT APPLICABLE | contextual/overlay section |
| complementary-products | * | section | NOT APPLICABLE | contextual/overlay section |
| footer | * | section | NOT APPLICABLE | header/footer group section |
| header | * | section | NOT APPLICABLE | header/footer group section |
| main-404 | * | section | NOT APPLICABLE | template-specific main section |
| main-article | * | section | NOT APPLICABLE | template-specific main section |
| main-blog | * | section | NOT APPLICABLE | template-specific main section |
| main-cart | * | section | NOT APPLICABLE | template-specific main section |
| main-collection | * | section | NOT APPLICABLE | template-specific main section |
| main-customers-account | * | section | NOT APPLICABLE | template-specific main section |
| main-customers-activate-account | * | section | NOT APPLICABLE | template-specific main section |
| main-customers-addresses | * | section | NOT APPLICABLE | template-specific main section |
| main-customers-login | * | section | NOT APPLICABLE | template-specific main section |
| main-customers-order | * | section | NOT APPLICABLE | template-specific main section |
| main-customers-register | * | section | NOT APPLICABLE | template-specific main section |
| main-customers-reset-password | * | section | NOT APPLICABLE | template-specific main section |
| main-list-collections | * | section | NOT APPLICABLE | template-specific main section |
| main-page | * | section | NOT APPLICABLE | template-specific main section |
| main-password | * | section | NOT APPLICABLE | template-specific main section |
| main-product | * | section | NOT APPLICABLE | template-specific main section |
| main-search | * | section | NOT APPLICABLE | template-specific main section |
| pickup-availability | * | section | NOT APPLICABLE | contextual/overlay section |
| predictive-search | * | section | NOT APPLICABLE | contextual/overlay section |
| product-downloads | * | section | NOT APPLICABLE | contextual/overlay section |
| product-recommendations | * | section | NOT APPLICABLE | contextual/overlay section |
| product-specifications | * | section | NOT APPLICABLE | contextual/overlay section |
| quick-view | * | section | NOT APPLICABLE | contextual/overlay section |
| recently-viewed-card | * | section | NOT APPLICABLE | contextual/overlay section |
| utility-bar | * | section | NOT APPLICABLE | header/footer group section |
