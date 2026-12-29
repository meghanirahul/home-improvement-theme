import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildPickupUrl, pickupButtonLabel } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('B1: buildPickupUrl formats locale-aware pickup section URLs', () => {
  assert.equal(buildPickupUrl('/', 12345), '/variants/12345/?section_id=pickup-availability');
  assert.equal(buildPickupUrl('/en-gb', '987'), '/en-gb/variants/987/?section_id=pickup-availability');
  assert.equal(buildPickupUrl('/fr/', '42'), '/fr/variants/42/?section_id=pickup-availability');
  assert.equal(buildPickupUrl('', '42'), '/variants/42/?section_id=pickup-availability');
  assert.equal(buildPickupUrl('/', ''), null);
  assert.equal(buildPickupUrl('/', null), null);
  assert.equal(buildPickupUrl('/', true), null);
  assert.equal(buildPickupUrl('//evil.example/', '42'), null);
});

test('B1: pickupButtonLabel picks singular vs plural label', () => {
  assert.equal(pickupButtonLabel(0, 'One', 'Many'), '');
  assert.equal(pickupButtonLabel(1, 'One', 'Many'), 'One');
  assert.equal(pickupButtonLabel(2, 'One', 'Many'), 'Many');
  assert.equal(pickupButtonLabel('3', 'One', 'Many'), 'Many');
  assert.equal(pickupButtonLabel(null, 'One', 'Many'), '');
});

test('B1: pickup-availability section uses pick_up_enabled filter, dialog, address, and phone', () => {
  const liquid = read('sections/pickup-availability.liquid');
  assert.match(liquid, /product_variant\.store_availabilities\s*\|\s*where:\s*'pick_up_enabled',\s*true/);
  assert.match(liquid, /closest_location\.location\.name/);
  assert.match(liquid, /closest_location\.pick_up_time/);
  assert.match(liquid, /<ironwood-dialog\b/);
  assert.match(liquid, /data-dialog-open=/);
  assert.match(liquid, /format_address/);
  assert.match(liquid, /\.phone/);
  assert.match(liquid, /product\.pickup_availability\.view_store_info/);
  assert.match(liquid, /product\.pickup_availability\.check_other_stores/);
});

test('B1: component--pickup-availability uses bare @ironwood imports, AbortController, sequence, and section guard', () => {
  const js = read('assets/component--pickup-availability.js');
  assert.match(js, /from '@ironwood\/core--base-element'/);
  assert.match(js, /from '@ironwood\/core--commerce-logic'/);
  assert.match(js, /from '@ironwood\/core--events'/);
  assert.match(js, /new AbortController\(\)/);
  assert.match(js, /createSequence\(\)/);
  assert.match(js, /isMatchingSection\(this\._sectionId,\s*detail\.sectionId\)/);
  assert.match(js, /buildPickupUrl\(/);
  assert.match(js, /this\.hidden = true/);
  assert.match(js, /disconnectedCallback\(\)/);
});

test('B1: main-product block and product.json place pickup_availability after buy_buttons', () => {
  const mainProduct = read('sections/main-product.liquid');
  const productBlock = read('snippets/product-block.liquid');
  assert.match(productBlock, /when 'pickup_availability'/);
  assert.match(mainProduct, /component--pickup-availability\.js/);
  const productJson = JSON.parse(read('templates/product.json'));
  const order = productJson.sections.main.block_order;
  const buyIdx = order.indexOf('buy_buttons');
  const pickupIdx = order.indexOf('pickup_availability');
  assert.ok(buyIdx > -1 && pickupIdx === buyIdx + 1);
  assert.equal(productJson.sections.main.blocks.pickup_availability.type, 'pickup_availability');
});
