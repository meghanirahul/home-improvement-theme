import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runB03({ browser, base }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  const check = (name, ok, msg) => {
    if (ok) {
      passed += 1;
      console.log(`  PASS ${name}`);
    } else {
      failed += 1;
      failures.push(`${name}: ${msg}`);
      console.log(`  FAIL ${name}: ${msg}`);
    }
  };

  try {
    await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    await page.waitForTimeout(400);

    // 1. Groups closed by default + visible chevron
    const initial = await page.evaluate(() => {
      const form = document.querySelector('form[data-facets-context="desktop"]');
      if (!form) return { found: false };
      const groups = [...form.querySelectorAll('details[data-facet-group]')];
      const openGroups = groups.filter((g) => g.open).length;
      const chevrons = groups.filter((g) => {
        const c = g.querySelector('.facets__summary-chevron svg');
        if (!c) return false;
        const r = c.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }).length;
      return { found: true, count: groups.length, openGroups, chevrons };
    });

    check(
      'groups closed by default',
      initial.found && initial.count > 0 && initial.openGroups === 0,
      `got ${JSON.stringify(initial)}`
    );
    check(
      'visible chevrons on all groups',
      initial.found && initial.chevrons === initial.count,
      `got ${JSON.stringify(initial)}`
    );

    if (initial.found && initial.count > 0) {
      // 2. Open first group, verify chevron rotates
      const firstSummary = page.locator('form[data-facets-context="desktop"] details[data-facet-group] summary').first();
      const firstChev = page.locator('form[data-facets-context="desktop"] details[data-facet-group] .facets__summary-chevron').first();
      const tBefore = await firstChev.evaluate((el) => getComputedStyle(el).transform);
      await firstSummary.click();
      await page.waitForTimeout(300);
      const isOpenAfter = await page.locator('form[data-facets-context="desktop"] details[data-facet-group]').first().evaluate((el) => el.open);
      const tAfter = await firstChev.evaluate((el) => getComputedStyle(el).transform);
      check('chevron rotates on open', isOpenAfter && tBefore !== tAfter, `open=${isOpenAfter} before=${tBefore} after=${tAfter}`);

      // 3. Check a checkbox inside first group (if present) and verify count + open state survive AJAX
      const firstCheckbox = page.locator('form[data-facets-context="desktop"] details[data-facet-group] input[type="checkbox"]:not([disabled])').first();
      if ((await firstCheckbox.count()) > 0) {
        const groupAttr = await page.locator('form[data-facets-context="desktop"] details[data-facet-group]').first().getAttribute('data-facet-group');
        await firstCheckbox.check();
        await page.waitForTimeout(1000);
        const afterAjax = await page.evaluate((gAttr) => {
          const g = document.querySelector(`form[data-facets-context="desktop"] details[data-facet-group="${CSS.escape(gAttr)}"]`);
          return {
            exists: Boolean(g),
            open: Boolean(g && g.open),
            countText: g?.querySelector('.facets__summary-count')?.textContent?.trim() || ''
          };
        }, groupAttr);
        check(
          'open state and selected count survive AJAX',
          afterAjax.exists && afterAjax.open && afterAjax.countText === '(1)',
          `got ${JSON.stringify(afterAjax)}`
        );

        // 4. Reload with active filter -> active group starts open
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(400);
        const afterReload = await page.evaluate((gAttr) => {
          const g = document.querySelector(`form[data-facets-context="desktop"] details[data-facet-group="${CSS.escape(gAttr)}"]`);
          return { open: Boolean(g && g.open), countText: g?.querySelector('.facets__summary-count')?.textContent?.trim() || '' };
        }, groupAttr);
        check('active group opens on reload', afterReload.open && afterReload.countText === '(1)', `got ${JSON.stringify(afterReload)}`);
      }
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
