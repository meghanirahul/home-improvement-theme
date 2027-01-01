import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M08: predictive search is a full-height sheet on phones with 56px thumbs and sticky footer', () => {
  const css = read('assets/component--predictive-search.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(css, /92dvh|100dvh/);
  assert.match(css, /56px/);
  assert.match(css, /position:\s*sticky/);
  assert.match(css, /safe-area-inset-bottom/);
});

test('M08: predictive search has a clear button and focuses input on open', () => {
  const header = read('sections/header.liquid');
  assert.match(header, /data-predictive-clear/);
  const js = read('assets/component--predictive-search.js');
  assert.match(js, /data-predictive-clear/);
  assert.match(js, /\.focus\(/);
});
