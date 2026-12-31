/**
 * BATCH-GALLERY B03: Desktop filter sidebar must not clip the left edge
 * of checkboxes or their focus rings.
 */
export default async function run({ browser, base }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const check = (name, ok, detail = '') => {
    if (ok) {
      passed++;
      console.log(`  PASS: ${name}${detail ? ` (${detail})` : ''}`);
    } else {
      failed++;
      failures.push(`${name}: ${detail}`);
      console.log(`  FAIL: ${name} -- ${detail}`);
    }
  };

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto(`${base}/collections/all`, { waitUntil: 'load' });
    await page.waitForTimeout(300);

    const res = await page.evaluate(() => {
      const sb = document.querySelector('.facets__sidebar');
      if (!sb) return { error: 'no .facets__sidebar' };
      const group = sb.querySelector('details[data-facet-group]');
      if (group) group.open = true;
      const cb = sb.querySelector('.facets__checkbox');
      if (!cb) return { error: 'no .facets__checkbox' };
      cb.focus();
      const sbRect = sb.getBoundingClientRect();
      const cbRect = cb.getBoundingClientRect();
      const cs = getComputedStyle(cb);
      const outlineWidth = parseFloat(cs.outlineWidth) || 0;
      const outlineOffset = parseFloat(cs.outlineOffset) || 0;
      const ringMargin = outlineWidth + outlineOffset;
      return {
        sbLeft: sbRect.left,
        sbRight: sbRect.right,
        cbLeft: cbRect.left,
        cbRight: cbRect.right,
        ringLeft: cbRect.left - ringMargin,
        ringMargin,
        padInlineStart: getComputedStyle(sb).paddingInlineStart
      };
    });

    if (res.error) {
      check('desktop sidebar checkbox found', false, res.error);
    } else {
      check(
        'checkbox box fully inside sidebar scroll container',
        res.cbLeft >= res.sbLeft && res.cbRight <= res.sbRight,
        JSON.stringify(res)
      );
      check(
        'checkbox focus ring not clipped on inline-start',
        res.ringLeft >= res.sbLeft - 0.5,
        JSON.stringify(res)
      );
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
