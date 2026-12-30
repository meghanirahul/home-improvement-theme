import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runB05({ browser, base }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  // Short desktop height so opening all groups forces internal sidebar scroll
  const context = await browser.newContext({ viewport: { width: 1280, height: 600 } });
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

    // Expand all filter groups in desktop sidebar
    await page.evaluate(() => {
      document.querySelectorAll('form[data-facets-context="desktop"] details[data-facet-group]').forEach((d) => {
        d.open = true;
      });
    });
    await page.waitForTimeout(200);

    const state = await page.evaluate(() => {
      const sb = document.querySelector('.facets__sidebar');
      const header = document.querySelector('.section-header');
      if (!sb) return { found: false };
      const cs = getComputedStyle(sb);
      const headerH = header ? header.getBoundingClientRect().height : 0;
      const topVal = parseFloat(cs.insetBlockStart || cs.top || '0');
      const maxH = cs.maxBlockSize || cs.maxHeight;
      const prevScrollY = window.scrollY;
      const canScrollInternally = sb.scrollHeight > sb.clientHeight;
      sb.scrollTop = sb.scrollHeight;
      const scrolledSb = sb.scrollTop;
      const pageDidNotScroll = window.scrollY === prevScrollY;
      return {
        found: true,
        position: cs.position,
        overflowY: cs.overflowY,
        maxH,
        topVal,
        headerH,
        scrollHeight: sb.scrollHeight,
        clientHeight: sb.clientHeight,
        canScrollInternally,
        scrolledSb,
        pageDidNotScroll
      };
    });

    check(
      'sidebar is sticky with independent vertical scroll',
      state.found && state.position === 'sticky' && (state.overflowY === 'auto' || state.overflowY === 'scroll') && state.maxH !== 'none',
      `got ${JSON.stringify(state)}`
    );
    check(
      'sidebar offset clears sticky header',
      state.found && state.topVal >= Math.max(0, state.headerH - 1),
      `top=${state.topVal} headerH=${state.headerH}`
    );
    if (state.canScrollInternally) {
      check(
        'last filter reachable via sidebar scroll without page scroll',
        state.scrolledSb > 0 && state.pageDidNotScroll,
        `scrolledSb=${state.scrolledSb} pageDidNotScroll=${state.pageDidNotScroll}`
      );
    } else {
      console.log(`  INFO sidebar fits within viewport (scrollHeight=${state.scrollHeight} <= clientHeight=${state.clientHeight})`);
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
