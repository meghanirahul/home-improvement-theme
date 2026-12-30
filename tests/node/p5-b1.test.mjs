import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  resolveSellingPlanState,
  sellingPlanDisplayPrice,
} from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('B1: resolveSellingPlanState hides when allocations are empty or invalid', () => {
  assert.deepEqual(resolveSellingPlanState({ requiresSellingPlan: false, allocations: [] }), {
    show: false,
    selectedId: '',
    activeAllocation: null,
  });
  assert.deepEqual(resolveSellingPlanState({ requiresSellingPlan: true, allocations: null }), {
    show: false,
    selectedId: '',
    activeAllocation: null,
  });
  assert.deepEqual(resolveSellingPlanState(null), {
    show: false,
    selectedId: '',
    activeAllocation: null,
  });
});

test('B1: resolveSellingPlanState defaults to one-time unless requiresSellingPlan', () => {
  const allocations = [
    { id: '101', price: 900, compareAtPrice: 1000 },
    { id: '102', price: 850, compareAtPrice: 1000 },
  ];
  assert.deepEqual(
    resolveSellingPlanState({ requiresSellingPlan: false, allocations }),
    { show: true, selectedId: '', activeAllocation: null }
  );
  assert.deepEqual(
    resolveSellingPlanState({ requiresSellingPlan: true, allocations }),
    { show: true, selectedId: '101', activeAllocation: allocations[0] }
  );
});

test('B1: resolveSellingPlanState honors selectedPlanId when valid and falls back safely', () => {
  const allocations = [
    { id: 101, price: 900, compareAtPrice: 1000 },
    { id: 102, price: 850, compareAtPrice: 1000 },
  ];
  assert.deepEqual(
    resolveSellingPlanState({ requiresSellingPlan: false, allocations, selectedPlanId: '102' }),
    { show: true, selectedId: '102', activeAllocation: allocations[1] }
  );
  assert.deepEqual(
    resolveSellingPlanState({ requiresSellingPlan: false, allocations, selectedPlanId: '999' }),
    { show: true, selectedId: '', activeAllocation: null }
  );
  assert.deepEqual(
    resolveSellingPlanState({ requiresSellingPlan: true, allocations, selectedPlanId: '999' }),
    { show: true, selectedId: '101', activeAllocation: allocations[0] }
  );
});

test('B1: sellingPlanDisplayPrice returns allocation price when chosen, else base price', () => {
  assert.deepEqual(
    sellingPlanDisplayPrice({
      basePrice: 1000,
      baseCompareAt: 1200,
      allocation: { id: '101', price: 900, compareAtPrice: 1000 },
    }),
    { price: 900, compareAtPrice: 1000, isSellingPlan: true }
  );
  assert.deepEqual(
    sellingPlanDisplayPrice({
      basePrice: 1000,
      baseCompareAt: 1200,
      allocation: { id: '102', price: 900, compareAtPrice: 900 },
    }),
    { price: 900, compareAtPrice: null, isSellingPlan: true }
  );
  assert.deepEqual(
    sellingPlanDisplayPrice({
      basePrice: 1000,
      baseCompareAt: 1200,
      allocation: null,
    }),
    { price: 1000, compareAtPrice: 1200, isSellingPlan: false }
  );
  assert.deepEqual(
    sellingPlanDisplayPrice({
      basePrice: 1000,
      baseCompareAt: 800,
      allocation: null,
    }),
    { price: 1000, compareAtPrice: null, isSellingPlan: false }
  );
});

test('B1: selling-plans snippet guards on selling_plan_groups, requires_selling_plan, and allocations', () => {
  const liquid = read('snippets/selling-plans.liquid');
  assert.match(liquid, /product\.selling_plan_groups\.size > 0/);
  assert.match(liquid, /variant\.selling_plan_allocations\.size > 0/);
  assert.match(liquid, /unless product\.requires_selling_plan/);
  assert.match(liquid, /product\.selling_plans\.one_time/);
  assert.match(liquid, /for allocation in variant\.selling_plan_allocations/);
  assert.match(liquid, /name="selling_plan"/);
});

test('B1: product-block shares selling plans on main and featured product and variant-picker swaps slot', () => {
  const block = read('snippets/product-block.liquid');
  const main = read('sections/main-product.liquid');
  const featured = read('sections/featured-product.liquid');
  const picker = read('assets/component--variant-picker.js');
  const comp = read('assets/component--selling-plans.js');

  assert.match(block, /if product\.selling_plan_groups\.size > 0/);
  assert.match(block, /render 'selling-plans'/);
  assert.match(block, /data-selling-plans-slot/);
  assert.match(block, /active_allocation\.price \| money/);
  assert.match(main, /component--selling-plans\.js/);
  assert.match(main, /component--selling-plans\.css/);
  assert.match(featured, /component--selling-plans\.js/);
  assert.match(featured, /component--selling-plans\.css/);
  assert.match(picker, /\[data-selling-plans-slot\]/);
  assert.match(comp, /formData\.delete\('selling_plan'\)/);
  assert.match(comp, /from '@ironwood\/core--commerce-logic'/);
});
