import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/collapsible-content.liquid'), 'utf8');

test('H09: collapsible-content uses native details/summary with optional FAQPage JSON-LD', () => {
  assert.match(src, /<details/);
  assert.match(src, /<summary/);
  assert.match(src, /"id":\s*"enable_faq_schema",\s*"default":\s*false/);
  assert.match(src, /"@type":\s*"FAQPage"/);
  assert.match(src, /block\.shopify_attributes/);
  assert.match(src, /"presets"/);
});
