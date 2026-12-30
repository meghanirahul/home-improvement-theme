import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as commerce from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

test('I01: buildProjectKitPayload filters selected available items, clamps qty, sums total', () => {
  assert.equal(typeof commerce.buildProjectKitPayload, 'function', 'buildProjectKitPayload must be exported');
  const fn = commerce.buildProjectKitPayload;

  // Nothing selected
  assert.deepEqual(fn([{ checked: false, available: true, id: '1', quantity: 2, priceCents: 1000 }]), {
    items: [],
    totalCents: 0,
  });

  // Sold out excluded even if checked
  assert.deepEqual(fn([
    { checked: true, available: false, id: '1', quantity: 1, priceCents: 500 },
    { checked: true, available: true, id: '2', quantity: 3, priceCents: 1200 },
    { checked: true, available: true, id: '3', quantity: 0, priceCents: 800 },
    { checked: true, available: true, id: '', quantity: 1, priceCents: 800 },
  ]), {
    items: [{ id: 2, quantity: 3 }],
    totalCents: 3600,
  });
});

test('I01: project-kit section enforces max 8 blocks, preset, shopify_attributes, and no re-POST', () => {
  const sec = fs.readFileSync(path.join(ROOT, 'sections/project-kit.liquid'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'assets/component--project-kit.js'), 'utf8');
  assert.match(sec, /"max_blocks":\s*8/);
  assert.match(sec, /block\.shopify_attributes/);
  assert.match(sec, /"presets"/);
  assert.match(js, /buildProjectKitPayload/);
  assert.match(js, /422/);
  assert.match(js, /cart\/add\.js/);
  assert.doesNotMatch(js, /retry|repost/i);
});
