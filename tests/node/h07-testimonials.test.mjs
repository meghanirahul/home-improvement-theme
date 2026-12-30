import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/testimonials.liquid'), 'utf8');

test('H07: testimonials uses merchant content only with explanatory placeholders and no star ratings', () => {
  const markup = src.replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, '');
  assert.doesNotMatch(markup, /star|rating|★|☆/i);
  assert.match(src, /block\.settings\.quote/);
  assert.match(src, /quote_placeholder/);
  assert.match(src, /block\.shopify_attributes/);
  assert.match(src, /"presets"/);
});
