import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const SECTIONS_DIR = path.join(ROOT, 'sections');

function readSection(file) {
  const src = fs.readFileSync(path.join(SECTIONS_DIR, file), 'utf8');
  const match = src.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  const liquid = match ? src.slice(0, match.index) : src;
  const schema = match ? JSON.parse(match[1]) : null;
  return { file, liquid, schema };
}

const NON_ADDABLE_OR_SYSTEM = new Set([
  'announcement-bar.liquid',
  'cart-drawer.liquid',
  'header.liquid',
  'footer.liquid',
  'utility-bar.liquid',
  'predictive-search.liquid',
  'pickup-availability.liquid',
  'quick-view.liquid',
  'recently-viewed-card.liquid',
  'complementary-products.liquid',
]);

test('E03: every section that iterates blocks outputs block.shopify_attributes', () => {
  const files = fs.readdirSync(SECTIONS_DIR).filter((f) => f.endsWith('.liquid')).sort();
  const missing = [];
  for (const file of files) {
    const { liquid, schema } = readSection(file);
    if (!schema || !Array.isArray(schema.blocks) || schema.blocks.length === 0) continue;
    // Skip sections whose only block type is @app (Shopify injects app block wrapper)
    if (schema.blocks.every((b) => b.type === '@app')) continue;
    // Skip sections that delegate block rendering to a snippet that itself renders shopify_attributes
    const delegatesToProductBlock = liquid.includes("render 'product-block'") || liquid.includes('render "product-block"');
    const delegatesToMegaMenu = liquid.includes("render 'mega-menu'") || liquid.includes('render "mega-menu"');
    if (delegatesToProductBlock) {
      const pb = fs.readFileSync(path.join(ROOT, 'snippets', 'product-block.liquid'), 'utf8');
      assert.match(pb, /block\.shopify_attributes/, 'snippets/product-block.liquid must output block.shopify_attributes');
      continue;
    }
    if (delegatesToMegaMenu) {
      const mm = fs.readFileSync(path.join(ROOT, 'snippets', 'mega-menu.liquid'), 'utf8');
      assert.match(mm, /block\.shopify_attributes/, 'snippets/mega-menu.liquid must output block.shopify_attributes');
      continue;
    }
    if (!/block\.shopify_attributes/.test(liquid)) {
      missing.push(file);
    }
  }
  assert.deepEqual(missing, [], `Sections missing block.shopify_attributes: ${missing.join(', ')}`);
});

test('E03: every addable section has at least one preset', () => {
  const files = fs.readdirSync(SECTIONS_DIR).filter((f) => f.endsWith('.liquid')).sort();
  const missing = [];
  for (const file of files) {
    if (NON_ADDABLE_OR_SYSTEM.has(file) || file.startsWith('main-')) continue;
    const { schema } = readSection(file);
    if (!schema) continue;
    if (!Array.isArray(schema.presets) || schema.presets.length === 0) {
      missing.push(file);
    }
  }
  assert.deepEqual(missing, [], `Addable sections missing presets: ${missing.join(', ')}`);
});

test('E03: every image-led addable section provides placeholder_svg_tag or responsive-image fallback', () => {
  const files = fs.readdirSync(SECTIONS_DIR).filter((f) => f.endsWith('.liquid')).sort();
  const missing = [];
  for (const file of files) {
    if (NON_ADDABLE_OR_SYSTEM.has(file) || file.startsWith('main-')) continue;
    const { liquid, schema } = readSection(file);
    if (!schema || !Array.isArray(schema.presets) || schema.presets.length === 0) continue;
    const hasImageSetting = (schema.settings || []).some((s) => s.type === 'image_picker')
      || (schema.blocks || []).some((b) => (b.settings || []).some((s) => s.type === 'image_picker'));
    if (!hasImageSetting) continue;
    const hasFallback = /placeholder_svg_tag/.test(liquid) || /render\s+['"]responsive-image['"]/.test(liquid) || /render\s+['"]product-card['"]/.test(liquid) || /render\s+['"]collection-card['"]/.test(liquid) || /render\s+['"]article-card['"]/.test(liquid);
    if (!hasFallback) {
      missing.push(file);
    }
  }
  assert.deepEqual(missing, [], `Image-led sections missing placeholder fallback: ${missing.join(', ')}`);
});
