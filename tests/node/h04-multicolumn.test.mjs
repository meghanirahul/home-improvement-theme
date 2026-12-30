import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/multicolumn.liquid'), 'utf8');

test('H04: multicolumn supports icon/image, heading, text, link, 1 to 6 per row, preset, shopify_attributes', () => {
  assert.match(src, /"min":\s*1,\s*"max":\s*6/);
  assert.match(src, /block\.settings\.image/);
  assert.match(src, /block\.settings\.icon/);
  assert.match(src, /block\.settings\.heading/);
  assert.match(src, /block\.settings\.text/);
  assert.match(src, /block\.settings\.link/);
  assert.match(src, /block\.shopify_attributes/);
  assert.match(src, /"presets"/);
});
