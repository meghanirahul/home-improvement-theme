# Option Matrix

Generated: 2027-01-01T09:51:11.691Z
Templates: templates/page.qa-1.json (22), templates/page.qa-2.json (12), templates/page.qa-3.json (15), templates/page.qa-4.json (25), templates/page.qa-5.json (24)
Summary: PASS=74, FAIL=4, NOT APPLICABLE=40

## Section Options
| Section | Option | Value | Status | Evidence |
| --- | --- | --- | --- | --- |
| collage | heading | probe-text | PASS | 390: height 1079.1->1126.2; headingStyles.marginBottom 0px->24px; headingStyles.fontSize 14px->22px / 1440: height 919.5->979.2; headingStyles.marginBottom 0px->24px; headingStyles.width 389.344px->1200px |
| collapsible-content | heading | probe-text | PASS | 390: height 214->261.1; text changed / 1440: height 268->327.7; text changed |
| collapsible-content | enable_faq_schema | true | FAIL | no measurable diff vs default |
| collection-list | heading | probe-text | PASS | 390: headingStyles.width 141.781px->121.891px; text changed / 1440: headingStyles.width 219.109px->188.375px; text changed |
| collection-list | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 502.7->1151.7; mediaStyles.width 386.656px->588px |
| collection-list | columns_desktop | 4 | PASS | 390: dom/html changed / 1440: height 502.7->426.4; mediaStyles.width 386.656px->285px |
| collection-list | mobile_layout | slideshow | PASS | 390: height 454.6->347.5; mediaStyles.width 173px->279.234px / 1440: dom/html changed |
| collection-list | padding_top | 120 | PASS | 390: height 454.6->461.6; innerStyles.paddingTop 33px->40px; gridStyles.paddingTop 33px->40px / 1440: height 502.7->562.7; innerStyles.paddingTop 60px->120px; gridStyles.paddingTop 60px->120px |
| collection-list | padding_top | 0 | PASS | 390: height 454.6->445.6; innerStyles.paddingTop 33px->24px; gridStyles.paddingTop 33px->24px / 1440: height 502.7->442.7; innerStyles.paddingTop 60px->0px; gridStyles.paddingTop 60px->0px |
| collection-list | padding_bottom | 120 | PASS | 390: height 454.6->461.6; innerStyles.paddingBottom 33px->40px; gridStyles.paddingBottom 33px->40px / 1440: height 502.7->562.7; innerStyles.paddingBottom 60px->120px; gridStyles.paddingBottom 60px->120px |
| collection-list | padding_bottom | 0 | PASS | 390: height 454.6->445.6; innerStyles.paddingBottom 33px->24px; gridStyles.paddingBottom 33px->24px / 1440: height 502.7->442.7; innerStyles.paddingBottom 60px->0px; gridStyles.paddingBottom 60px->0px |
| contact-form | heading | probe-text | PASS | 390: text changed / 1440: text changed |
| custom-liquid | custom_liquid | probe-liquid | PASS | 390: height 0->24.8; text changed / 1440: height 0->25.6; text changed |
| featured-blog | heading | probe-text | PASS | 390: height 1321.8->1323.8; headingStyles.width 358px->121.891px; headingStyles.fontSize 20px->22px / 1440: height 584.6->597.6; headingStyles.width 384px->188.375px; headingStyles.fontSize 20px->34px |
| featured-blog | post_limit | 6 | PASS | 390: height 1321.8->2560.8; text changed / 1440: height 584.6->1023.6; text changed |
| featured-blog | show_view_all | false | PASS | 390: height 1321.8->1297; text changed / 1440: height 584.6->559; text changed |
| featured-collection | heading | probe-text | PASS | 390: headingStyles.width 157.219px->121.891px; text changed / 1440: headingStyles.width 242.969px->188.375px; text changed |
| featured-collection | products_to_show | 12 | PASS | 390: dom/html changed / 1440: dom/html changed |
| featured-collection | columns_desktop | 2 | PASS | 390: dom/html changed / 1440: height 627.8->936.8; gridStyles.gridTemplateColumns 285px 285px 285px 285px->588px 588px; mediaStyles.width 285px->588px |
| featured-collection | columns_desktop | 3 | PASS | 390: dom/html changed / 1440: height 627.8->729.5; gridStyles.gridTemplateColumns 285px 285px 285px 285px->386.656px 386.672px 386.656px; mediaStyles.width 285px->386.656px |
| featured-collection | mobile_layout | slideshow | PASS | 390: height 459.5->486.8; gridStyles.paddingInlineStart 0px->16px; gridStyles.paddingInlineEnd 0px->16px / 1440: dom/html changed |
| featured-collection | show_view_all | false | PASS | 390: height 459.5->454.3; text changed / 1440: text changed |
| featured-collection | show_quick_add | false | PASS | 390: innerWidth 0->390; innerStyles.paddingTop 0px->33px; innerStyles.paddingBottom 0px->33px / 1440: innerWidth 0->1440; innerStyles.paddingTop 0px->60px; innerStyles.paddingBottom 0px->60px |
| featured-collection | padding_top | 120 | PASS | 390: height 459.5->466.5 / 1440: height 627.8->687.8 |
| featured-collection | padding_top | 0 | PASS | 390: height 459.5->450.5 / 1440: height 627.8->567.8 |
| featured-collection | padding_bottom | 120 | PASS | 390: height 459.5->466.5 / 1440: height 627.8->687.8 |
| featured-collection | padding_bottom | 0 | PASS | 390: height 459.5->450.5 / 1440: height 627.8->567.8 |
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
| image-with-text | image_side | end | PASS | 390: dom/html changed / 1440: dom/html changed |
| image-with-text | padding_top | 120 | PASS | 390: height 448.8->455.8; innerStyles.paddingTop 33px->40px / 1440: height 558->618; innerStyles.paddingTop 60px->120px |
| image-with-text | padding_top | 0 | PASS | 390: height 448.8->439.8; innerStyles.paddingTop 33px->24px / 1440: height 558->498; innerStyles.paddingTop 60px->0px |
| image-with-text | padding_bottom | 120 | PASS | 390: height 448.8->455.8; innerStyles.paddingBottom 33px->40px / 1440: height 558->618; innerStyles.paddingBottom 60px->120px |
| image-with-text | padding_bottom | 0 | PASS | 390: height 448.8->439.8; innerStyles.paddingBottom 33px->24px / 1440: height 558->498; innerStyles.paddingBottom 60px->0px |
| logo-list | heading | probe-text | PASS | 390: height 210->257.1; text changed / 1440: height 184->243.7; text changed |
| multicolumn | heading | probe-text | PASS | 390: height 114->161.1; text changed / 1440: height 120->179.7; text changed |
| multicolumn | columns_desktop | 6 | PASS | 390: dom/html changed / 1440: gridStyles.gridTemplateColumns 384px 384px 384px->180px 180px 180px 180px 180px 180px |
| newsletter | heading | probe-text | PASS | 390: height 174->209.1; text changed / 1440: height 165.2->212.9; text changed |
| newsletter | text | probe-richtext | PASS | 390: height 174->214.8; text changed / 1440: height 165.2->210.8; text changed |
| project-kit | heading | probe-text | PASS | 390: height 390.9->434; text changed / 1440: height 392.8->448.4; text changed |
| recently-viewed | heading | probe-text | FAIL | issue: hidden, zero height, hidden, zero height / 390: dom/html changed / 1440: dom/html changed |
| recently-viewed | products_to_show | 8 | FAIL | issue: hidden, zero height, hidden, zero height / 390: dom/html changed / 1440: dom/html changed |
| rich-text | text_alignment | center | PASS | 390: headingStyles.textAlign start->center / 1440: headingStyles.textAlign start->center |
| rich-text | padding_top | 120 | PASS | 390: height 156.3->163.3; innerStyles.paddingTop 33px->40px / 1440: height 197.3->257.3; innerStyles.paddingTop 60px->120px |
| rich-text | padding_top | 0 | PASS | 390: height 156.3->147.3; innerStyles.paddingTop 33px->24px / 1440: height 197.3->137.3; innerStyles.paddingTop 60px->0px |
| rich-text | padding_bottom | 120 | PASS | 390: height 156.3->163.3; innerStyles.paddingBottom 33px->40px / 1440: height 197.3->257.3; innerStyles.paddingBottom 60px->120px |
| rich-text | padding_bottom | 0 | PASS | 390: height 156.3->147.3; innerStyles.paddingBottom 33px->24px / 1440: height 197.3->137.3; innerStyles.paddingBottom 60px->0px |
| shop-the-room | heading | probe-text | PASS | 390: height 510.5->549.6; text changed / 1440: height 649.2->704.9; text changed |
| slideshow | autoplay | true | PASS | 390: text changed / 1440: text changed |
| slideshow | autoplay_speed | 10 | PASS | 390: dom/html changed / 1440: dom/html changed |
| testimonials | heading | probe-text | PASS | 390: height 224->271.1; text changed / 1440: height 162->221.7; text changed |
| video | heading | probe-text | PASS | 390: height 267.4->310.5; text changed / 1440: height 795->850.7; text changed |
| video | description | probe-text | FAIL | no measurable diff vs default |
| featured-blog | blog | blog | NOT APPLICABLE | blog picker requires store media/reference |
| featured-collection | collection | collection | NOT APPLICABLE | collection picker requires store media/reference |
| featured-product | product | product | NOT APPLICABLE | product picker requires store media/reference |
| image-banner | image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| image-banner | image_mobile | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
| image-with-text | image | image_picker | NOT APPLICABLE | image_picker picker requires store media/reference |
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
