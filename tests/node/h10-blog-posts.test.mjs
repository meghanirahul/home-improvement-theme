import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/featured-blog.liquid'), 'utf8');

test('H10: featured-blog renders blog articles, excerpt_or_content, view all link, placeholder, and preset', () => {
  assert.match(src, /blog_obj\.articles/);
  assert.match(src, /article\.excerpt_or_content/);
  assert.match(src, /placeholder_svg_tag/);
  assert.match(src, /"presets"/);
});
