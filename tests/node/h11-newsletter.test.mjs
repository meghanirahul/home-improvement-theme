import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/newsletter.liquid'), 'utf8');

test('H11: newsletter uses customer form with accessible success/error states and preset', () => {
  assert.match(src, /form\s+'customer'/);
  assert.match(src, /contact\[tags\]/);
  assert.match(src, /form\.posted_successfully\?/);
  assert.match(src, /role="status"/);
  assert.match(src, /form\.errors/);
  assert.match(src, /role="alert"/);
  assert.match(src, /aria-invalid="true"/);
  assert.match(src, /"presets"/);
});
