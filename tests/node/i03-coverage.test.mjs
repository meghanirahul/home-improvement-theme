import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { calculateCoverageUnits } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

test('I03: calculateCoverageUnits rounds up with waste and converts m2/ft2', () => {
  assert.equal(calculateCoverageUnits({ area: 0, coveragePerUnit: 2 }), 0);
  assert.equal(calculateCoverageUnits({ area: 10, coveragePerUnit: 0 }), 0);
  assert.equal(calculateCoverageUnits({ area: 10, areaUnit: 'm2', coveragePerUnit: 2, coverageUnit: 'm2', wastePercent: 0 }), 5);
  assert.equal(calculateCoverageUnits({ area: 10, areaUnit: 'm2', coveragePerUnit: 2, coverageUnit: 'm2', wastePercent: 10 }), 6);
  // 10 m2 = 107.639 ft2 -> with 10% waste = 118.403 ft2 -> / 20 ft2 per unit = 5.92 -> 6
  assert.equal(calculateCoverageUnits({ area: 10, areaUnit: 'm2', coveragePerUnit: 20, coverageUnit: 'ft2', wastePercent: 10 }), 6);
});

test('I03: coverage_calculator block hides without data and fills quantity input', () => {
  const sec = fs.readFileSync(path.join(ROOT, 'sections/main-product.liquid'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'assets/component--coverage-calculator.js'), 'utf8');
  assert.match(sec, /coverage_calculator/);
  assert.match(sec, /cov_num > 0/);
  assert.match(js, /calculateCoverageUnits/);
  assert.match(js, /input\[name="quantity"\]/);
});
