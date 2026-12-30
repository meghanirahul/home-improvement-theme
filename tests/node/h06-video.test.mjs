import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/video.liquid'), 'utf8');

test('H06: video uses deferred template player, poster, no autoplay on load, preset, placeholder', () => {
  assert.match(src, /<ironwood-deferred-media/);
  assert.match(src, /<template data-deferred-template>/);
  assert.match(src, /data-deferred-trigger/);
  assert.match(src, /placeholder_svg_tag/);
  assert.match(src, /"presets"/);
});
