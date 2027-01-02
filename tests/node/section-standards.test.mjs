import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const SECTIONS_DIR = path.join(ROOT, 'sections');

export const STANDARD_SETTING_SPECS = {
  padding_top: {
    type: 'range',
    min: 0,
    max: 120,
    step: 4,
    unit: 'px',
    label: 't:sections.shared.settings.padding_top.label'
  },
  padding_bottom: {
    type: 'range',
    min: 0,
    max: 120,
    step: 4,
    unit: 'px',
    label: 't:sections.shared.settings.padding_bottom.label'
  },
  mobile_spacing: {
    type: 'select',
    default: 'auto',
    label: 't:sections.shared.settings.mobile_spacing.label',
    options: [
      { value: 'auto', label: 't:sections.shared.settings.mobile_spacing.options.auto' },
      { value: 'compact', label: 't:sections.shared.settings.mobile_spacing.options.compact' },
      { value: 'none', label: 't:sections.shared.settings.mobile_spacing.options.none' },
      { value: 'desktop', label: 't:sections.shared.settings.mobile_spacing.options.desktop' }
    ]
  },
  section_width: {
    type: 'select',
    default: 'page',
    label: 't:sections.shared.settings.section_width.label',
    options: [
      { value: 'page', label: 't:sections.shared.settings.section_width.options.page' },
      { value: 'full', label: 't:sections.shared.settings.section_width.options.full' }
    ]
  },
  color_scheme: {
    type: 'select',
    default: 'light_editorial',
    label: 't:sections.shared.settings.color_scheme.label',
    options: [
      { value: 'light_editorial', label: 't:sections.shared.settings.color_scheme.options.light_editorial' },
      { value: 'dark_premium', label: 't:sections.shared.settings.color_scheme.options.dark_premium' },
      { value: 'product_discovery', label: 't:sections.shared.settings.color_scheme.options.product_discovery' },
      { value: 'promotional', label: 't:sections.shared.settings.color_scheme.options.promotional' },
      { value: 'technical', label: 't:sections.shared.settings.color_scheme.options.technical' },
      { value: 'interactive_shopping', label: 't:sections.shared.settings.color_scheme.options.interactive_shopping' },
      { value: 'footer_navigation', label: 't:sections.shared.settings.color_scheme.options.footer_navigation' }
    ]
  },
  heading_size: {
    type: 'select',
    default: 'medium',
    label: 't:sections.shared.settings.heading_size.label',
    options: [
      { value: 'small', label: 't:sections.shared.settings.heading_size.options.small' },
      { value: 'medium', label: 't:sections.shared.settings.heading_size.options.medium' },
      { value: 'large', label: 't:sections.shared.settings.heading_size.options.large' }
    ]
  },
  heading_align: {
    type: 'select',
    default: 'left',
    label: 't:sections.shared.settings.heading_align.label',
    options: [
      { value: 'left', label: 't:sections.shared.settings.heading_align.options.left' },
      { value: 'center', label: 't:sections.shared.settings.heading_align.options.center' }
    ]
  }
};

export const STANDARD_ORDER = [
  'padding_top',
  'padding_bottom',
  'mobile_spacing',
  'section_width',
  'color_scheme',
  'heading_size',
  'heading_align'
];

// Sections required to declare each standard group. Expanded in T02/T03/T04.
const REQUIRED_SPACING = [
  'announcement-bar', 'utility-bar', 'header', 'footer',
  'collage', 'collapsible-content', 'collection-list', 'contact-form',
  'custom-liquid', 'featured-blog', 'featured-collection', 'featured-product',
  'image-banner', 'image-with-text', 'logo-list', 'multicolumn',
  'newsletter', 'project-kit', 'recently-viewed', 'rich-text',
  'shop-the-room', 'slideshow', 'testimonials', 'video',
  'product-downloads', 'product-recommendations', 'product-specifications',
  'main-404', 'main-article', 'main-blog', 'main-cart',
  'main-collection', 'main-list-collections', 'main-page', 'main-product', 'main-search'
];
const REQUIRED_COLOR = [
  'announcement-bar', 'utility-bar', 'header', 'footer',
  'collage', 'collapsible-content', 'collection-list', 'contact-form',
  'custom-liquid', 'featured-blog', 'featured-collection', 'featured-product',
  'image-with-text', 'logo-list', 'multicolumn',
  'newsletter', 'project-kit', 'recently-viewed', 'rich-text',
  'shop-the-room', 'testimonials', 'video',
  'product-downloads', 'product-recommendations', 'product-specifications',
  'main-404', 'main-article', 'main-blog', 'main-cart',
  'main-collection', 'main-list-collections', 'main-page', 'main-product', 'main-search'
];
const REQUIRED_WIDTH = [
  'announcement-bar', 'utility-bar', 'header', 'footer',
  'collage', 'collapsible-content', 'collection-list', 'contact-form',
  'featured-blog', 'featured-collection', 'featured-product',
  'image-banner', 'image-with-text', 'logo-list', 'multicolumn',
  'newsletter', 'project-kit', 'recently-viewed', 'rich-text',
  'shop-the-room', 'slideshow', 'testimonials', 'video',
  'product-downloads', 'product-recommendations', 'product-specifications',
  'main-404', 'main-article', 'main-blog', 'main-cart',
  'main-collection', 'main-list-collections', 'main-page', 'main-product', 'main-search'
];
const REQUIRED_HEADING = [
  'collage', 'collapsible-content', 'collection-list', 'contact-form',
  'featured-blog', 'featured-collection', 'image-banner', 'logo-list',
  'multicolumn', 'newsletter', 'project-kit', 'recently-viewed',
  'shop-the-room', 'testimonials', 'video',
  'product-downloads', 'product-recommendations', 'product-specifications'
];

function relativeLuminance(hex) {
  const value = parseInt(hex.slice(1), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function readSchema(file) {
  const raw = fs.readFileSync(path.join(SECTIONS_DIR, file), 'utf8');
  const m = raw.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  return m ? JSON.parse(m[1]) : null;
}

test('T01: shared section-attrs snippet and CSS contract exist', () => {
  const snipPath = path.join(ROOT, 'snippets', 'section-attrs.liquid');
  assert.ok(fs.existsSync(snipPath), 'missing snippets/section-attrs.liquid');
  const snip = fs.readFileSync(snipPath, 'utf8');
  for (const id of STANDARD_ORDER) {
    assert.match(snip, new RegExp(`settings\\.${id}\\b`), `section-attrs.liquid must read settings.${id}`);
  }

  const cssVars = fs.readFileSync(path.join(ROOT, 'snippets', 'css-variables.liquid'), 'utf8');
  assert.match(cssVars, /--section-bg-ink:/, 'css-variables.liquid missing --section-bg-ink');
  assert.match(cssVars, /--section-fg-ink:/, 'css-variables.liquid missing --section-fg-ink');
  assert.match(cssVars, /--color-accent-on-technical:/, 'css-variables.liquid missing --color-accent-on-technical');
  for (const id of [
    'light-editorial',
    'dark-premium',
    'product-discovery',
    'promotional',
    'technical',
    'interactive-shopping',
    'footer-navigation'
  ]) {
    assert.ok(cssVars.includes(`--scheme-${id}-bg:`), `css-variables.liquid missing --scheme-${id}-bg`);
    assert.ok(cssVars.includes(`--scheme-${id}-fg:`), `css-variables.liquid missing --scheme-${id}-fg`);
  }

  const baseCss = fs.readFileSync(path.join(ROOT, 'assets', 'base.css'), 'utf8');
  for (const sel of [
    '[data-mobile-spacing="compact"]',
    '[data-mobile-spacing="none"]',
    '[data-mobile-spacing="desktop"]',
    '[data-section-width="full"]',
    '[data-color-scheme="light_editorial"]',
    '[data-color-scheme="dark_premium"]',
    '[data-color-scheme="product_discovery"]',
    '[data-color-scheme="promotional"]',
    '[data-color-scheme="technical"]',
    '[data-color-scheme="interactive_shopping"]',
    '[data-color-scheme="footer_navigation"]',
    '[data-color-scheme="soft"]',
    '[data-color-scheme="dark"]',
    '[data-color-scheme="ink"]',
    '[data-heading-size="small"]',
    '[data-heading-size="large"]',
    '[data-heading-align="center"]'
  ]) {
    assert.ok(baseCss.includes(sel), `base.css missing contract selector: ${sel}`);
  }
});

function darkenHex(hex, percent) {
  const v = parseInt(hex.slice(1), 16);
  let r = ((v >> 16) & 255) / 255;
  let g = ((v >> 8) & 255) / 255;
  let b = (v & 255) / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  let l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  l = Math.max(0, l - percent / 100);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return '#' + [f(h + 1 / 3), f(h), f(h - 1 / 3)]
    .map((x) => Math.round(x * 255).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

test('T01/T03/C02: all seven color schemes and legacy aliases pass 4.5:1 text contrast in Foundry, Workshop, and Slate', () => {
  const raw = fs.readFileSync(path.join(ROOT, 'config', 'settings_data.json'), 'utf8');
  const data = JSON.parse(raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
  for (const [name, p] of Object.entries(data.presets)) {
    const accentOnSoft = darkenHex(p.color_accent, 12);
    const accentOnTechnical = darkenHex(p.color_accent, 16);
    const schemes = {
      light_editorial: { bg: p.color_background, fg: p.color_foreground, muted: p.color_ink_muted, accent: p.color_accent },
      dark_premium: { bg: p.color_dark_background, fg: p.color_dark_foreground, muted: p.color_structure_muted, accent: p.color_accent_on_dark },
      product_discovery: { bg: p.color_surface, fg: p.color_foreground, muted: p.color_ink_muted, accent: accentOnSoft },
      promotional: { bg: p.color_foreground, fg: p.color_background, muted: p.color_structure_muted, accent: p.color_accent_on_dark },
      technical: { bg: p.color_surface_alt, fg: p.color_foreground, muted: p.color_ink_muted, accent: accentOnTechnical },
      interactive_shopping: { bg: p.color_background, fg: p.color_foreground, muted: p.color_ink_muted, accent: p.color_accent },
      footer_navigation: { bg: p.color_dark_background, fg: p.color_dark_foreground, muted: p.color_structure_muted, accent: p.color_accent_on_dark }
    };
    for (const [scheme, c] of Object.entries(schemes)) {
      const fgRatio = contrastRatio(c.fg, c.bg);
      const mutedRatio = contrastRatio(c.muted, c.bg);
      assert.ok(fgRatio >= 4.5, `${name}/${scheme} fg(${c.fg}) on bg(${c.bg}) = ${fgRatio.toFixed(2)}:1 < 4.5`);
      assert.ok(mutedRatio >= 4.5, `${name}/${scheme} muted(${c.muted}) on bg(${c.bg}) = ${mutedRatio.toFixed(2)}:1 < 4.5`);
      const accentRatio = contrastRatio(c.accent, c.bg);
      const minAccent = (scheme === 'light_editorial' || scheme === 'interactive_shopping') ? 3.0 : 4.5;
      assert.ok(accentRatio >= minAccent, `${name}/${scheme} accent(${c.accent}) on bg(${c.bg}) = ${accentRatio.toFixed(2)}:1 < ${minAccent}`);
    }
  }
});

test('T01: every section declaring standard settings uses identical specs and order', () => {
  const files = fs.readdirSync(SECTIONS_DIR).filter((f) => f.endsWith('.liquid')).sort();
  const issues = [];

  for (const file of files) {
    const type = file.replace(/\.liquid$/, '');
    const schema = readSchema(file);
    if (!schema || !Array.isArray(schema.settings)) continue;
    const byId = new Map();
    const positions = [];
    for (let i = 0; i < schema.settings.length; i += 1) {
      const s = schema.settings[i];
      if (s && s.id && Object.hasOwn(STANDARD_SETTING_SPECS, s.id)) {
        byId.set(s.id, s);
        positions.push({ id: s.id, index: i, orderIdx: STANDARD_ORDER.indexOf(s.id) });
      }
    }

    for (const req of REQUIRED_SPACING) {
      if (type === req) {
        for (const id of ['padding_top', 'padding_bottom', 'mobile_spacing']) {
          if (!byId.has(id)) issues.push(`${file}: missing required spacing setting ${id}`);
        }
      }
    }
    for (const req of REQUIRED_COLOR) {
      if (type === req && !byId.has('color_scheme')) {
        issues.push(`${file}: missing required setting color_scheme`);
      }
    }
    for (const req of REQUIRED_WIDTH) {
      if (type === req && !byId.has('section_width')) {
        issues.push(`${file}: missing required setting section_width`);
      }
    }
    for (const req of REQUIRED_HEADING) {
      if (type === req) {
        for (const id of ['heading_size', 'heading_align']) {
          if (!byId.has(id)) issues.push(`${file}: missing required heading setting ${id}`);
        }
      }
    }

    for (const [id, actual] of byId.entries()) {
      const spec = STANDARD_SETTING_SPECS[id];
      if (actual.type !== spec.type) issues.push(`${file}.${id}: type ${actual.type} !== ${spec.type}`);
      if (actual.label !== spec.label) issues.push(`${file}.${id}: label ${actual.label} !== ${spec.label}`);
      if (spec.type === 'range') {
        for (const k of ['min', 'max', 'step', 'unit']) {
          if (actual[k] !== spec[k]) issues.push(`${file}.${id}: ${k} ${actual[k]} !== ${spec[k]}`);
        }
        if (typeof actual.default !== 'number' || actual.default < 0 || actual.default > 120 || actual.default % 4 !== 0) {
          issues.push(`${file}.${id}: default ${actual.default} out of range 0..120 step 4`);
        }
      } else if (spec.type === 'select') {
        if (JSON.stringify(actual.options) !== JSON.stringify(spec.options)) {
          issues.push(`${file}.${id}: options differ from standard contract`);
        }
      }
    }

    // Check relative order matches STANDARD_ORDER
    for (let i = 1; i < positions.length; i += 1) {
      if (positions[i].orderIdx < positions[i - 1].orderIdx) {
        issues.push(`${file}: standard setting order violation (${positions[i - 1].id} before ${positions[i].id})`);
      }
    }
  }

  assert.deepEqual(issues, [], issues.join('\n'));
});
