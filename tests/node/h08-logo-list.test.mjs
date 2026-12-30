import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/logo-list.liquid'), 'utf8');

test('H08: logo-list has preset, placeholders, optional links, and block shopify_attributes', () => {
  assert.match(src, /placeholder_svg_tag/);
  assert.match(src, /block\.settings\.link/);
  assert.match(src, /block\.shopify_attributes/);
  assert.match(src, /"presets"/);
});
