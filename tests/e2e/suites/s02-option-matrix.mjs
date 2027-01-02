import fs from 'node:fs/promises';
import path from 'node:path';
import { assertNotPasswordPage } from '../lib/env.mjs';

const MANIFEST_PATH = path.resolve(import.meta.dirname, '..', 'lib', 'qa-matrix-manifest.json');
const REPORT_PATH = path.resolve(import.meta.dirname, '..', '..', '..', 'docs', 'qa-evidence', 'OPTION-MATRIX.md');

const VIEWPORTS = [
  { width: 390, height: 844, label: '390' },
  { width: 1440, height: 900, label: '1440' }
];

const STYLE_KEYS = [
  'paddingTop',
  'paddingBottom',
  'paddingInlineStart',
  'paddingInlineEnd',
  'marginTop',
  'marginBottom',
  'maxWidth',
  'width',
  'backgroundColor',
  'color',
  'textAlign',
  'fontSize',
  'fontWeight',
  'display',
  'gridTemplateColumns',
  'flexDirection',
  'justifyContent',
  'alignItems',
  'overflowX',
  'aspectRatio',
  'objectPosition',
  'opacity',
  'position'
];

async function captureSectionSnapshots(page, sectionKeys, styleKeys) {
  return page.evaluate(
    ({ keys, sKeys }) => {
      function pickStyles(el) {
        if (!el) return null;
        const cs = getComputedStyle(el);
        const out = {};
        for (const k of sKeys) out[k] = cs[k] ?? '';
        return out;
      }

      function findSectionEl(key) {
        return (
          document.getElementById(`shopify-section-${key}`) ||
          document.querySelector(`[id^="shopify-section-"][id$="__${key}"]`)
        );
      }

      function normalizeHtml(html, key, fullId) {
        const shortId = fullId.replace(/^shopify-section-/, '');
        return html
          .replaceAll(fullId, '__FULL_SEC__')
          .replaceAll(shortId, '__SEC__')
          .replaceAll(key, '__KEY__')
          .replace(/data-section-id="[^"]*"/g, 'data-section-id="__SEC__"')
          .replace(/\s+style="[^"]*--reveal[^"]*"/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      }

      const result = {};
      for (const key of keys) {
        const el = findSectionEl(key);
        if (!el) {
          result[key] = { exists: false };
          continue;
        }
        const inner =
          [...el.children].find((c) => !['LINK', 'STYLE', 'SCRIPT', 'TEMPLATE'].includes(c.tagName)) ||
          el;
        const heading = el.querySelector('h1,h2,h3,h4');
        const grid = el.querySelector('[class*="grid"],[class*="columns"],[class*="slides"],[class*="track"],[class*="list"]');
        const media = el.querySelector('.media');
        const imgs = [...el.querySelectorAll('img')].slice(0, 4).map((img) => ({
          src: img.getAttribute('src') || '',
          currentSrc: img.currentSrc || '',
          srcsetLen: (img.getAttribute('srcset') || '').length,
          alt: img.alt || '',
          ratio: img.naturalHeight ? Number((img.naturalWidth / img.naturalHeight).toFixed(3)) : 0
        }));
        const rect = el.getBoundingClientRect();
        const innerRect = inner.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const innerCs = getComputedStyle(inner);
        const hidden =
          cs.display === 'none' ||
          cs.visibility === 'hidden' ||
          innerCs.display === 'none' ||
          innerCs.visibility === 'hidden';
        const op = parseFloat(cs.opacity) * parseFloat(innerCs.opacity);
        const html = el.outerHTML;
        const hasLiquidError = /Liquid error\b/i.test(html);
        const hasTranslationMissing = /translation missing:/i.test(el.innerText || '');
        const jsonLd = [...el.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
          (s.textContent || '').trim()
        );

        result[key] = {
          exists: true,
          hidden,
          opacity: Number.isNaN(op) ? 1 : Number(op.toFixed(3)),
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10,
          innerHeight: Math.round(innerRect.height * 10) / 10,
          innerWidth: Math.round(innerRect.width * 10) / 10,
          hasLiquidError,
          hasTranslationMissing,
          normalizedHtml: normalizeHtml(html, key, el.id),
          rootStyles: pickStyles(el),
          innerStyles: pickStyles(inner),
          headingStyles: pickStyles(heading),
          gridStyles: pickStyles(grid),
          mediaStyles: pickStyles(media),
          mediaRectRatio: media
            ? (() => {
                const mr = media.getBoundingClientRect();
                return mr.height > 0 ? Number((mr.width / mr.height).toFixed(3)) : 0;
              })()
            : 0,
          imgs,
          jsonLd,
          textSample: (el.innerText || '').trim().slice(0, 160)
        };
      }
      return result;
    },
    { keys: sectionKeys, sKeys: styleKeys }
  );
}

function diffSnapshots(def, varSnap) {
  const diffs = [];
  if (!def?.exists) return { ok: false, diffs: ['default section missing'] };
  if (!varSnap?.exists) return { ok: false, diffs: ['variant section missing'] };

  if (Math.abs(def.height - varSnap.height) > 0.5) diffs.push(`height ${def.height}->${varSnap.height}`);
  if (Math.abs(def.innerWidth - varSnap.innerWidth) > 0.5) diffs.push(`innerWidth ${def.innerWidth}->${varSnap.innerWidth}`);
  if (def.mediaRectRatio !== varSnap.mediaRectRatio) diffs.push(`mediaRatio ${def.mediaRectRatio}->${varSnap.mediaRectRatio}`);

  for (const bucket of ['rootStyles', 'innerStyles', 'headingStyles', 'gridStyles', 'mediaStyles']) {
    const a = def[bucket];
    const b = varSnap[bucket];
    if (!a || !b) continue;
    for (const k of Object.keys(a)) {
      if (a[k] !== b[k]) diffs.push(`${bucket}.${k} ${a[k]}->${b[k]}`);
    }
  }

  if (JSON.stringify(def.imgs) !== JSON.stringify(varSnap.imgs)) diffs.push('imgs changed');
  if (JSON.stringify(def.jsonLd) !== JSON.stringify(varSnap.jsonLd)) diffs.push('json-ld changed');
  if (def.textSample !== varSnap.textSample) diffs.push('text changed');
  if (diffs.length === 0 && def.normalizedHtml !== varSnap.normalizedHtml) {
    diffs.push('dom/html changed');
  }

  return { ok: diffs.length > 0, diffs };
}

async function scrollAllSections(page, sectionKeys) {
  await page.evaluate(async (keys) => {
    for (const key of keys) {
      const el =
        document.getElementById(`shopify-section-${key}`) ||
        document.querySelector(`[id^="shopify-section-"][id$="__${key}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'instant', block: 'center' });
        await new Promise((r) => setTimeout(r, 80));
      }
    }
    window.scrollTo(0, 0);
  }, sectionKeys);
  await page.waitForTimeout(300);
}

async function findMissingSectionKeys(page, sectionKeys) {
  return page.evaluate((keys) => {
    const missing = [];
    for (const key of keys) {
      const el =
        document.getElementById(`shopify-section-${key}`) ||
        document.querySelector(`[id^="shopify-section-"][id$="__${key}"]`);
      if (!el) missing.push(key);
    }
    return missing;
  }, sectionKeys);
}

async function waitForQaTemplate(page, base, tpl, { maxAttempts = 3, retryDelayMs = 1000 } = {}) {
  const url = `${base}${tpl.url}`;
  const allKeys = tpl.entries.map((e) => e.sectionKey);
  let lastStatus = 0;
  let lastMissing = allKeys;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    lastStatus = resp ? resp.status() : 0;

    if (lastStatus >= 200 && lastStatus < 400) {
      lastMissing = await findMissingSectionKeys(page, allKeys);
      if (lastMissing.length === 0) {
        return { ok: true, status: lastStatus, attempt, missing: [] };
      }
    }

    if (attempt < maxAttempts) {
      await page.waitForTimeout(retryDelayMs * attempt);
    }
  }

  return {
    ok: false,
    status: lastStatus,
    attempt: maxAttempts,
    missing: lastMissing,
    reason:
      lastStatus < 200 || lastStatus >= 400
        ? `HTTP ${lastStatus}`
        : `template fallback (missing ${lastMissing.length}/${allKeys.length} sections: ${lastMissing.slice(0, 3).join(', ')})`
  };
}

export default async function runS02OptionMatrix({ browser, base, products, helpers }) {
  const manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8'));
  let passed = 0;
  let failed = 0;
  const failures = [];

  // Map: `${sectionType}|${settingId}|${label}` -> { vp390: ..., vp1440: ... }
  const matrix = new Map();
  const pageErrors = [];

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);

    try {
      // Allow recently-viewed persistence inside this QA test context only (never modifies theme code)
      await page.addInitScript(() => {
        const orig = window.Shopify;
        const cp = {
          preferencesProcessingAllowed: () => true,
          analyticsProcessingAllowed: () => true,
          marketingAllowed: () => false,
          saleOfDataAllowed: () => false,
          userCanBeTracked: () => true
        };
        if (orig && typeof orig === 'object') {
          orig.customerPrivacy = orig.customerPrivacy || cp;
        } else {
          window.Shopify = { customerPrivacy: cp };
        }
      });

      // Seed recently-viewed history naturally by visiting two real product pages
      const seedList = (products?.all || []).slice(0, 2);
      for (const sp of seedList) {
        if (!sp?.handle) continue;
        await page.goto(`${base}/products/${sp.handle}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(450);
      }

      for (const tpl of manifest.templates) {
        const allKeys = tpl.entries.map((e) => e.sectionKey);
        const loadResult = await waitForQaTemplate(page, base, tpl);
        if (!loadResult.ok) {
          const msg = `${tpl.view}@${vp.label}: ${loadResult.reason}`;
          pageErrors.push(msg);
          failed += 1;
          failures.push(msg);
          console.log(`  FAIL ${msg}`);
          for (const entry of tpl.entries) {
            if (entry.kind !== 'variant') continue;
            const rowKey = `${entry.sectionType}|${entry.settingId}|${entry.label}`;
            if (!matrix.has(rowKey)) {
              matrix.set(rowKey, {
                sectionType: entry.sectionType,
                settingId: entry.settingId,
                settingType: entry.settingType,
                defaultValue: entry.defaultValue,
                testValue: entry.testValue,
                label: entry.label,
                results: {}
              });
            }
            matrix.get(rowKey).results[vp.label] = {
              ok: false,
              diffs: [],
              issues: [loadResult.reason],
              height: 0
            };
          }
          continue;
        }
        if (loadResult.attempt > 1) {
          console.log(`  INFO ${tpl.view}@${vp.label}: served on attempt ${loadResult.attempt}`);
        }
        if (tpl.entries.some((e) => e.sectionType === 'recently-viewed')) {
          await page
            .waitForFunction(
              () => {
                const els = [...document.querySelectorAll('ironwood-recently-viewed')];
                return els.length > 0 && els.every((el) => !el.hidden && el.querySelector('[data-recent-list] li'));
              },
              null,
              { timeout: 12000 }
            )
            .catch(() => {});
        } else {
          await page.waitForTimeout(350);
        }
        await scrollAllSections(page, allKeys);

        const overflow = await helpers.noOverflowX(page);
        if (!overflow.ok) {
          const msg = `${tpl.view}@${vp.label}: overflowX +${overflow.overflow}px (${overflow.scrollWidth}>${overflow.innerWidth})`;
          pageErrors.push(msg);
          failed += 1;
          failures.push(msg);
          console.log(`  FAIL ${msg}`);
        } else {
          passed += 1;
          console.log(`  PASS ${tpl.view}@${vp.label} no overflow (${tpl.count} sections)`);
        }

        const snaps = await captureSectionSnapshots(page, allKeys, STYLE_KEYS);

        for (const entry of tpl.entries) {
          const s = snaps[entry.sectionKey];
          if (!s?.exists) {
            const msg = `${tpl.view}@${vp.label} ${entry.sectionKey}: missing from DOM`;
            failures.push(msg);
            failed += 1;
            continue;
          }
          if (s.hasLiquidError || s.hasTranslationMissing) {
            const msg = `${tpl.view}@${vp.label} ${entry.sectionKey}: ${s.hasLiquidError ? 'Liquid error' : 'translation missing'}`;
            failures.push(msg);
            failed += 1;
            console.log(`  FAIL ${msg}`);
          }
          if (entry.kind === 'variant') {
            const rowKey = `${entry.sectionType}|${entry.settingId}|${entry.label}`;
            if (!matrix.has(rowKey)) {
              matrix.set(rowKey, {
                sectionType: entry.sectionType,
                settingId: entry.settingId,
                settingType: entry.settingType,
                defaultValue: entry.defaultValue,
                testValue: entry.testValue,
                label: entry.label,
                results: {}
              });
            }
            const defSnap = snaps[entry.defaultSectionKey];
            const diff = diffSnapshots(defSnap, s);
            const issues = [];
            if (s.hasLiquidError) issues.push('Liquid error');
            if (s.hasTranslationMissing) issues.push('translation missing');
            if (s.hidden) issues.push('hidden');
            if (s.height <= 0 && entry.settingId !== 'enable_faq_schema') {
              issues.push('zero height');
            }
            matrix.get(rowKey).results[vp.label] = {
              ok: diff.ok && issues.length === 0,
              diffs: diff.diffs,
              issues,
              height: s.height
            };
          }
        }
      }
    } finally {
      await context.close();
    }
  }

  // Evaluate matrix: PASS if measurable change occurs at 390 OR 1440 (and no errors/hidden at either).
  // Note: desktop-only options (e.g. columns_desktop) legitimately change only at 1440,
  // and mobile_layout legitimately changes only at 390.
  let passCount = 0;
  let failCount = 0;
  const rows = [];

  for (const item of matrix.values()) {
    const r390 = item.results['390'];
    const r1440 = item.results['1440'];
    const hasHardIssue = Boolean((r390?.issues?.length || 0) + (r1440?.issues?.length || 0));
    const changed390 = Boolean(r390?.diffs?.length);
    const changed1440 = Boolean(r1440?.diffs?.length);
    const isPass = !hasHardIssue && (changed390 || changed1440);
    if (isPass) {
      passCount += 1;
      passed += 1;
    } else {
      failCount += 1;
      failed += 1;
      const reason = hasHardIssue
        ? `390:[${(r390?.issues || []).join(',')}] 1440:[${(r1440?.issues || []).join(',')}]`
        : 'no measurable diff vs default at 390 or 1440';
      failures.push(`${item.sectionType}.${item.settingId}=${item.label}: ${reason}`);
      console.log(`  FAIL ${item.sectionType}.${item.settingId}=${item.label}: ${reason}`);
    }
    const noteParts = [];
    if (hasHardIssue) noteParts.push(`issue: ${[...(r390?.issues || []), ...(r1440?.issues || [])].join(', ')}`);
    if (changed390) noteParts.push(`390: ${r390.diffs.slice(0, 3).join('; ')}`);
    if (changed1440) noteParts.push(`1440: ${r1440.diffs.slice(0, 3).join('; ')}`);
    if (!noteParts.length) noteParts.push('no measurable diff vs default');

    rows.push({
      sectionType: item.sectionType,
      settingId: item.settingId,
      label: item.label,
      status: isPass ? 'PASS' : 'FAIL',
      note: noteParts.join(' | ').replace(/\|/g, '/')
    });
  }

  let naCount = 0;
  const naRows = [];
  for (const [secType, list] of Object.entries(manifest.naSettingsBySection || {})) {
    for (const s of list) {
      naCount += 1;
      naRows.push({
        sectionType: secType,
        settingId: s.id,
        label: s.type,
        status: 'NOT APPLICABLE',
        note: s.reason
      });
    }
  }
  for (const sec of manifest.notApplicableSections || []) {
    naCount += 1;
    naRows.push({
      sectionType: sec.type,
      settingId: '*',
      label: 'section',
      status: 'NOT APPLICABLE',
      note: sec.reason
    });
  }

  const md = [
    '# Option Matrix',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Templates: ${manifest.templates.map((t) => `${t.file} (${t.count})`).join(', ')}`,
    `Summary: PASS=${passCount}, FAIL=${failCount}, NOT APPLICABLE=${naCount}`,
    '',
    ...(pageErrors.length
      ? ['## Page Errors', ...pageErrors.map((e) => `- ${e}`), '']
      : []),
    '## Section Options',
    '| Section | Option | Value | Status | Evidence |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map((r) => `| ${r.sectionType} | ${r.settingId} | ${r.label} | ${r.status} | ${r.note} |`),
    ...naRows.map((r) => `| ${r.sectionType} | ${r.settingId} | ${r.label} | ${r.status} | ${r.note} |`),
    ''
  ].join('\n');

  await fs.mkdir(path.dirname(REPORT_PATH), { recursive: true });
  await fs.writeFile(REPORT_PATH, md, 'utf8');
  console.log(`  Wrote ${path.relative(process.cwd(), REPORT_PATH)} (PASS=${passCount}, FAIL=${failCount}, NA=${naCount})`);

  return { passed, failed, failures, passCount, failCount, naCount };
}
