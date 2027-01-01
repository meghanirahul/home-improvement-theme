import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SECTIONS_DIR = path.join(ROOT, 'sections');
const TEMPLATES_DIR = path.join(ROOT, 'templates');
const MANIFEST_PATH = path.join(ROOT, 'tests', 'e2e', 'lib', 'qa-matrix-manifest.json');
const MAX_PER_TEMPLATE = 25;

const GROUP_SECTIONS = new Set(['header', 'footer', 'announcement-bar', 'utility-bar']);
const NON_PAGE_SECTIONS = new Set([
  'cart-drawer',
  'complementary-products',
  'pickup-availability',
  'predictive-search',
  'product-downloads',
  'product-recommendations',
  'product-specifications',
  'quick-view',
  'recently-viewed-card'
]);

const DEFAULT_COLLECTION = process.env.QA_COLLECTION || 'on-sale';
const DEFAULT_COLLECTION_ALT = process.env.QA_COLLECTION_ALT || 'automated-collection';
const DEFAULT_PRODUCT = process.env.QA_PRODUCT || 'brass-tone-leaf-decorative-tray';
const DEFAULT_MULTI_PRODUCT = process.env.QA_MULTI_PRODUCT || 'cabinet-handle-set-6-pieces';
const DEFAULT_BLOG = process.env.QA_BLOG || 'news';

function extractSchema(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const m = raw.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  if (!m) return null;
  return JSON.parse(m[1]);
}

function isPageRenderable(type, schema) {
  if (type.startsWith('main-')) return { ok: false, reason: 'template-specific main section' };
  if (GROUP_SECTIONS.has(type)) return { ok: false, reason: 'header/footer group section' };
  if (NON_PAGE_SECTIONS.has(type)) return { ok: false, reason: 'contextual/overlay section' };
  if (!Array.isArray(schema.presets) || schema.presets.length === 0) {
    return { ok: false, reason: 'no preset' };
  }
  if (schema.enabled_on?.groups?.length) {
    return { ok: false, reason: `enabled_on groups: ${schema.enabled_on.groups.join(',')}` };
  }
  if (schema.enabled_on?.templates?.length && !schema.enabled_on.templates.includes('page')) {
    return { ok: false, reason: `enabled_on templates: ${schema.enabled_on.templates.join(',')}` };
  }
  if (schema.disabled_on?.templates?.includes('page')) {
    return { ok: false, reason: 'disabled on page template' };
  }
  return { ok: true };
}

function sanitizeKey(str) {
  return String(str).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function buildSeedSettings(type, schema) {
  const settings = {};
  for (const s of schema.settings || []) {
    if (!s || !s.id) continue;
    if (s.type === 'collection') settings[s.id] = DEFAULT_COLLECTION;
    else if (s.type === 'product') settings[s.id] = type === 'quick-order-list' ? DEFAULT_MULTI_PRODUCT : DEFAULT_PRODUCT;
    else if (s.type === 'blog') settings[s.id] = DEFAULT_BLOG;
    else if (s.id === 'heading' && s.type === 'text' && !s.default) settings[s.id] = 'QA Section Heading';
    else if (type === 'custom-liquid' && s.id === 'custom_liquid') settings[s.id] = '<p>QA custom block</p>';
    else if (type === 'map' && s.id === 'address') settings[s.id] = '<p>123 Workshop Ave, Suite 4</p>';
    else if (type === 'map' && s.id === 'hours') settings[s.id] = '<p>Mon-Fri 9:00 AM - 5:00 PM</p>';
    else if (type === 'map' && s.id === 'directions_label') settings[s.id] = 'Get directions';
    else if (type === 'map' && s.id === 'directions_link') settings[s.id] = '/pages/contact';
    else if (type === 'project-guide' && s.id === 'intro') settings[s.id] = '<p>Prepare your tools and workspace before starting.</p>';
    else if (type === 'project-guide' && s.id === 'skill_level') settings[s.id] = 'Beginner';
    else if (type === 'project-guide' && s.id === 'estimated_time') settings[s.id] = '1 hour';
  }
  return settings;
}

function buildDefaultBlocks(type, schema) {
  const preset = schema.presets?.[0];
  const blocks = {};
  const order = [];
  if (Array.isArray(preset?.blocks) && preset.blocks.length > 0) {
    preset.blocks.forEach((b, idx) => {
      if (!b || !b.type || b.type === '@app') return;
      const key = `b${idx}_${sanitizeKey(b.type)}`;
      const bSettings = { ...(b.settings || {}) };
      const bSchema = (schema.blocks || []).find((x) => x.type === b.type);
      if (bSchema) {
        for (const bs of bSchema.settings || []) {
          if (bs.type === 'collection' && !bSettings[bs.id]) {
            bSettings[bs.id] = type === 'product-tabs' && idx % 2 === 1 ? DEFAULT_COLLECTION_ALT : DEFAULT_COLLECTION;
          }
          if (bs.type === 'product' && !bSettings[bs.id]) {
            bSettings[bs.id] = type === 'project-guide' ? DEFAULT_MULTI_PRODUCT : DEFAULT_PRODUCT;
          }
          if (bs.type === 'blog' && !bSettings[bs.id]) bSettings[bs.id] = DEFAULT_BLOG;
          if (type === 'collapsible-content' && bs.id === 'heading' && !bSettings[bs.id]) bSettings[bs.id] = 'QA Question';
          if (type === 'collapsible-content' && bs.id === 'content' && !bSettings[bs.id]) bSettings[bs.id] = '<p>QA answer copy.</p>';
          if (type === 'scrolling-text' && bs.id === 'text' && !bSettings[bs.id]) {
            bSettings[bs.id] = idx % 2 === 0 ? 'Workshop grade hardware' : 'Measured for lasting fit';
          }
          if (type === 'icon-features' && bs.id === 'heading' && !bSettings[bs.id]) bSettings[bs.id] = `Feature ${idx + 1}`;
          if (type === 'icon-features' && bs.id === 'text' && !bSettings[bs.id]) bSettings[bs.id] = 'Short merchant detail text.';
          if (type === 'promo-tiles' && bs.id === 'heading' && !bSettings[bs.id]) bSettings[bs.id] = `Tile ${idx + 1}`;
          if (type === 'promo-tiles' && bs.id === 'text' && !bSettings[bs.id]) bSettings[bs.id] = 'Shop curated hardware sets.';
          if (type === 'promo-tiles' && bs.id === 'link_label' && !bSettings[bs.id]) bSettings[bs.id] = 'Shop now';
          if (type === 'promo-tiles' && bs.id === 'link' && !bSettings[bs.id]) bSettings[bs.id] = '/collections/on-sale';
          if (type === 'image-gallery' && bs.id === 'caption' && !bSettings[bs.id]) bSettings[bs.id] = `Gallery item ${idx + 1}`;
          if (type === 'product-tabs' && bs.id === 'label' && !bSettings[bs.id]) {
            bSettings[bs.id] = idx % 2 === 0 ? 'On sale' : 'Featured';
          }
          if (type === 'project-guide' && b.type === 'step' && bs.id === 'title' && !bSettings[bs.id]) {
            bSettings[bs.id] = idx === 0 ? 'Measure and mark' : 'Install hardware';
          }
          if (type === 'project-guide' && b.type === 'step' && bs.id === 'text' && !bSettings[bs.id]) {
            bSettings[bs.id] = '<p>Follow clearances carefully before drilling.</p>';
          }
          if (type === 'project-guide' && b.type === 'material' && bs.id === 'uses_coverage' && bSettings[bs.id] === undefined) {
            bSettings[bs.id] = true;
          }
          if (type === 'project-guide' && b.type === 'material' && bs.id === 'coverage_per_unit' && !bSettings[bs.id]) {
            bSettings[bs.id] = '2.5';
          }
          if (type === 'project-guide' && b.type === 'material' && bs.id === 'note' && !bSettings[bs.id]) {
            bSettings[bs.id] = 'One set per cabinet run.';
          }
        }
      }
      blocks[key] = { type: b.type, settings: bSettings };
      order.push(key);
    });
    return order.length ? { blocks, block_order: order } : {};
  }
  const usableBlock = (schema.blocks || []).find((b) => b && b.type && b.type !== '@app');
  if (usableBlock) {
    const key = `b0_${sanitizeKey(usableBlock.type)}`;
    const bSettings = {};
    for (const bs of usableBlock.settings || []) {
      if (bs.type === 'collection') bSettings[bs.id] = DEFAULT_COLLECTION;
      if (bs.type === 'product') bSettings[bs.id] = DEFAULT_PRODUCT;
      if (bs.type === 'blog') bSettings[bs.id] = DEFAULT_BLOG;
    }
    blocks[key] = { type: usableBlock.type, settings: bSettings };
    order.push(key);
    return { blocks, block_order: order };
  }
  return {};
}

function makeVariantsForSetting(s) {
  if (!s || !s.id) return { variants: [], naReason: null };
  const def = s.default;
  if (s.type === 'select') {
    const opts = (s.options || []).map((o) => o.value);
    const nonDef = opts.filter((v) => v !== def);
    if (nonDef.length === 0) return { variants: [], naReason: 'only one option' };
    return { variants: nonDef.map((v) => ({ value: v, label: String(v) })), naReason: null };
  }
  if (s.type === 'checkbox') {
    const next = !Boolean(def);
    return { variants: [{ value: next, label: String(next) }], naReason: null };
  }
  if (s.type === 'range') {
    const min = Number(s.min ?? 0);
    const max = Number(s.max ?? 100);
    const step = Number(s.step ?? 1);
    const cur = def !== undefined ? Number(def) : min;
    let next = cur !== max ? max : min;
    // Align to step from min
    const steps = Math.round((next - min) / step);
    next = Math.min(max, Math.max(min, min + steps * step));
    if (next === cur) return { variants: [], naReason: 'range has single value' };
    const variants = [{ value: next, label: String(next) }];
    if (min !== cur && min !== next && (s.id === 'padding_top' || s.id === 'padding_bottom')) {
      variants.push({ value: min, label: String(min) });
    }
    return { variants, naReason: null };
  }
  if (s.type === 'text' || s.type === 'textarea') {
    return { variants: [{ value: 'QA Probe Label', label: 'probe-text' }], naReason: null };
  }
  if (s.type === 'richtext') {
    return { variants: [{ value: '<p>QA probe copy.</p>', label: 'probe-richtext' }], naReason: null };
  }
  if (s.type === 'liquid') {
    return { variants: [{ value: '<p data-qa-liquid="1">QA Liquid</p>', label: 'probe-liquid' }], naReason: null };
  }
  if (s.type === 'color') {
    return { variants: [{ value: '#8B3A2A', label: '#8B3A2A' }], naReason: null };
  }
  if (s.type === 'url') {
    return { variants: [{ value: '/collections/all', label: '/collections/all' }], naReason: null };
  }
  return { variants: [], naReason: `${s.type} picker requires store media/reference` };
}

function main() {
  // Remove previous generated templates/page.qa-*.json
  for (const f of fs.readdirSync(TEMPLATES_DIR)) {
    if (/^page\.qa-\d+\.json$/.test(f)) {
      fs.unlinkSync(path.join(TEMPLATES_DIR, f));
    }
  }

  const sectionFiles = fs.readdirSync(SECTIONS_DIR).filter((f) => f.endsWith('.liquid')).sort();
  const notApplicableSections = [];
  const testableSections = [];

  for (const file of sectionFiles) {
    const type = file.replace(/\.liquid$/, '');
    const schema = extractSchema(path.join(SECTIONS_DIR, file));
    if (!schema) {
      notApplicableSections.push({ type, reason: 'no schema' });
      continue;
    }
    const eligible = isPageRenderable(type, schema);
    if (!eligible.ok) {
      notApplicableSections.push({ type, reason: eligible.reason });
      continue;
    }
    const seedSettings = buildSeedSettings(type, schema);
    const defaultBlocks = buildDefaultBlocks(type, schema);
    const settingChecks = [];
    const naSettings = [];

    for (const s of schema.settings || []) {
      if (!s || !s.id) continue;
      if (type === 'multicolumn' && (s.id === 'image_shape' || s.id === 'image_shape_mobile')) {
        naSettings.push({ id: s.id, type: s.type, reason: 'requires merchant block image in multicolumn' });
        continue;
      }
      if (type === 'project-guide' && (s.id === 'image_shape' || s.id === 'image_shape_mobile')) {
        naSettings.push({ id: s.id, type: s.type, reason: 'requires merchant step image in project-guide' });
        continue;
      }
      if (type === 'project-cards' && s.id === 'show_view_all') {
        naSettings.push({ id: s.id, type: s.type, reason: 'requires published article in selected blog' });
        continue;
      }
      const { variants, naReason } = makeVariantsForSetting(s);
      if (naReason) {
        naSettings.push({ id: s.id, type: s.type, reason: naReason });
      } else {
        for (const v of variants) {
          settingChecks.push({
            settingId: s.id,
            settingType: s.type,
            defaultValue: s.default ?? null,
            testValue: v.value,
            label: v.label
          });
        }
      }
    }

    testableSections.push({ type, seedSettings, defaultBlocks, settingChecks, naSettings });
  }

  // Pack sections into page.qa-N.json (max 25 sections per template).
  // Keep each section's default instance in the same template as its variants.
  const templates = [];
  let current = { sections: {}, order: [], entries: [] };

  const flush = () => {
    if (current.order.length === 0) return;
    templates.push(current);
    current = { sections: {}, order: [], entries: [] };
  };

  for (const sec of testableSections) {
    const need = 1 + sec.settingChecks.length;
    if (current.order.length > 0 && current.order.length + need > MAX_PER_TEMPLATE && need <= MAX_PER_TEMPLATE) {
      flush();
    }

    let chunkIdx = 0;
    let remaining = sec.settingChecks.slice();
    do {
      if (current.order.length >= MAX_PER_TEMPLATE || (remaining.length > 0 && current.order.length >= MAX_PER_TEMPLATE - 1)) {
        flush();
      }
      const defKey = `${sanitizeKey(sec.type)}_def${chunkIdx > 0 ? `_${chunkIdx}` : ''}`;
      current.sections[defKey] = {
        type: sec.type,
        settings: { ...sec.seedSettings },
        ...sec.defaultBlocks
      };
      current.order.push(defKey);
      current.entries.push({
        kind: 'default',
        sectionType: sec.type,
        sectionKey: defKey
      });

      const space = MAX_PER_TEMPLATE - current.order.length;
      const slice = remaining.splice(0, space);
      slice.forEach((chk, i) => {
        const varKey = `${sanitizeKey(sec.type)}_${sanitizeKey(chk.settingId)}_${i}${chunkIdx > 0 ? `_${chunkIdx}` : ''}`.slice(0, 48);
        current.sections[varKey] = {
          type: sec.type,
          settings: {
            ...sec.seedSettings,
            [chk.settingId]: chk.testValue
          },
          ...sec.defaultBlocks
        };
        current.order.push(varKey);
        current.entries.push({
          kind: 'variant',
          sectionType: sec.type,
          sectionKey: varKey,
          defaultSectionKey: defKey,
          settingId: chk.settingId,
          settingType: chk.settingType,
          defaultValue: chk.defaultValue,
          testValue: chk.testValue,
          label: chk.label
        });
      });

      chunkIdx += 1;
    } while (remaining.length > 0);
  }
  flush();

  const manifest = {
    generatedAt: new Date().toISOString(),
    maxPerTemplate: MAX_PER_TEMPLATE,
    templates: [],
    notApplicableSections,
    naSettingsBySection: Object.fromEntries(
      testableSections.map((s) => [s.type, s.naSettings])
    )
  };

  templates.forEach((tpl, idx) => {
    const num = idx + 1;
    const view = `qa-${num}`;
    const filename = `page.${view}.json`;
    const fullPath = path.join(TEMPLATES_DIR, filename);
    const json = {
      sections: tpl.sections,
      order: tpl.order
    };
    fs.writeFileSync(fullPath, JSON.stringify(json, null, 2) + '\n', 'utf8');
    manifest.templates.push({
      view,
      file: `templates/${filename}`,
      url: `/pages/contact?view=${view}`,
      count: tpl.order.length,
      entries: tpl.entries
    });
  });

  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const totalVariants = manifest.templates.reduce(
    (sum, t) => sum + t.entries.filter((e) => e.kind === 'variant').length,
    0
  );
  console.log(
    `[generate-qa-templates] Wrote ${manifest.templates.length} templates ` +
    `(${testableSections.length} testable sections, ${totalVariants} variant checks, ` +
    `${notApplicableSections.length} NA sections).`
  );
}

main();
