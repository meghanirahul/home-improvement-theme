import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('C4: image-with-text and rich-text define heading, text, button blocks and presets', () => {
  const iwt = read('sections/image-with-text.liquid');
  const rt = read('sections/rich-text.liquid');
  assert.match(iwt, /"id": "image_side"/);
  assert.match(iwt, /"type": "heading"/);
  assert.match(iwt, /"type": "text"/);
  assert.match(iwt, /"type": "button"/);
  assert.match(iwt, /render 'responsive-image'/);
  assert.match(iwt, /placeholder:\s*'image'/);
  assert.match(read('snippets/responsive-image.liquid'), /placeholder_svg_tag/);
  assert.match(iwt, /"presets"/);

  assert.match(rt, /"type": "heading"/);
  assert.match(rt, /"type": "text"/);
  assert.match(rt, /"type": "button"/);
  assert.match(rt, /"presets"/);
});

test('C4: index.json wires image-banner, featured-collection, collection-list, image-with-text, rich-text', () => {
  const index = JSON.parse(read('templates/index.json'));
  assert.deepEqual(index.order, [
    'banner',
    'featured_collection',
    'collection_list',
    'image_with_text',
    'rich_text',
  ]);
  assert.equal(index.sections.banner.type, 'image-banner');
  assert.equal(index.sections.featured_collection.type, 'featured-collection');
  assert.equal(index.sections.collection_list.type, 'collection-list');
  assert.equal(index.sections.image_with_text.type, 'image-with-text');
  assert.equal(index.sections.rich_text.type, 'rich-text');
});
