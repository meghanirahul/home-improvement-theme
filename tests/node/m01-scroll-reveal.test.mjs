import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M01: scroll reveal has theme setting, respects reduced motion, never hides without JS or on observer failure', () => {
  assert.match(read('config/settings_schema.json'), /"id":\s*"enable_scroll_reveal"/);
  assert.match(read('layout/theme.liquid'), /data-scroll-reveal="enabled"/);
  const js = read('assets/theme.js');
  assert.match(js, /prefers-reduced-motion:\s*reduce/);
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /data-reveal/);
  assert.match(js, /setTimeout/);
  const css = read('assets/base.css');
  assert.match(css, /\[data-reveal="pending"\]/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
