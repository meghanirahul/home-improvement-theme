import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('P01: project-guide has numbered steps, native no-JS cart form, variants, partial stock, calculator, and preset', () => {
  const sec = fs.readFileSync(path.join(ROOT, 'sections', 'project-guide.liquid'), 'utf8');
  assert.match(sec, /<ol class="project-guide__steps"/);
  assert.match(sec, /<form action="\{\{ routes\.cart_add_url \}\}" method="post"/);
  assert.match(sec, /name="items\[\{\{ row_idx \}\}\]\[id\]"/);
  assert.match(sec, /name="items\[\{\{ row_idx \}\}\]\[quantity\]"/);
  assert.match(sec, /inventory_management == 'shopify'/);
  assert.match(sec, /inventory_policy == 'deny'/);
  assert.match(sec, /data-guide-calc/);
  assert.match(sec, /render 'section-attrs'/);
  assert.match(sec, /render 'responsive-image'/);
  assert.match(sec, /"presets"/);

  const js = fs.readFileSync(path.join(ROOT, 'assets', 'component--project-guide.js'), 'utf8');
  assert.match(js, /registerElement\('ironwood-project-guide'/);
  assert.match(js, /buildProjectKitPayload/);
  assert.match(js, /calculateCoverageUnits/);
  assert.match(js, /Never re-POST/);
});
