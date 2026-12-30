import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runB08({ browser, base, helpers }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const context = await browser.newContext({ viewport: { width: 360, height: 740 } });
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

    const layout = await page.evaluate(() => {
      const tb = document.querySelector('.facets__toolbar');
      const filterBtn = document.querySelector('[data-facets-trigger]');
      const sortSel = document.querySelector('[data-facets-toolbar-sort]');
      const countEl = document.querySelector('[data-facets-count]');
      if (!tb || !filterBtn || !sortSel || !countEl) {
        return {
          found: false,
          hasTb: Boolean(tb),
          hasFilter: Boolean(filterBtn),
          hasSort: Boolean(sortSel),
          hasCount: Boolean(countEl)
        };
      }
      const tbCs = getComputedStyle(tb);
      const fr = filterBtn.getBoundingClientRect();
      const sr = sortSel.getBoundingClientRect();
      const cr = countEl.getBoundingClientRect();
      const sideBySide = Math.abs(fr.top - sr.top) < 8 && sr.left >= fr.right - 2;
      const countBelow = cr.top >= Math.max(fr.bottom, sr.bottom) - 2;
      return {
        found: true,
        position: tbCs.position,
        sideBySide,
        countBelow,
        filterRect: { top: fr.top, right: fr.right, bottom: fr.bottom, left: fr.left },
        sortRect: { top: sr.top, right: sr.right, bottom: sr.bottom, left: sr.left },
        countRect: { top: cr.top }
      };
    });

    check(
      'mobile toolbar has Filter and Sort side by side with count below',
      layout.found && layout.sideBySide && layout.countBelow,
      `got ${JSON.stringify(layout)}`
    );
    check(
      'mobile toolbar is sticky',
      layout.found && layout.position === 'sticky',
      `got position=${layout.position}`
    );

    const overflow = await helpers.noOverflowX(page);
    check('no horizontal overflow at 360px', overflow.ok, `overflow=+${overflow.overflow}px`);

    // Scroll down and check sticky toolbar remains inside viewport near header
    if (layout.found) {
      await page.evaluate(() => window.scrollTo(0, 600));
      await page.waitForTimeout(200);
      const stuck = await page.evaluate(() => {
        const tb = document.querySelector('.facets__toolbar');
        const header = document.querySelector('.section-header');
        const tr = tb.getBoundingClientRect();
        const hr = header ? header.getBoundingClientRect() : { bottom: 0 };
        return { tbTop: tr.top, headerBottom: hr.bottom, inView: tr.top >= 0 && tr.bottom <= window.innerHeight };
      });
      check(
        'mobile toolbar stays stuck under header after scroll',
        stuck.inView && stuck.tbTop >= stuck.headerBottom - 2,
        `got ${JSON.stringify(stuck)}`
      );
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
