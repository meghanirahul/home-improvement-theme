import fs from 'node:fs/promises';
import path from 'node:path';
import { SHOTS_DIR } from './env.mjs';

/**
 * Checks whether an element satisfies the strict visibility definition:
 * - product of opacity up the entire ancestor chain > 0.99
 * - computed visibility !== 'hidden' (and !== 'collapse')
 * - bounding box width and height > 0 and inside viewport
 * - document.elementFromPoint(center) is the element or a descendant
 */
export async function visible(page, target) {
  const checkFn = (el) => {
    if (!el) {
      return { ok: false, reasons: ['element not found'], details: null };
    }
    const reasons = [];
    let opacityProduct = 1;
    let node = el;
    while (node && node.nodeType === 1) {
      const cs = getComputedStyle(node);
      const op = parseFloat(cs.opacity);
      if (!Number.isNaN(op)) opacityProduct *= op;
      if (cs.visibility === 'hidden' || cs.visibility === 'collapse') {
        reasons.push(`visibility:${cs.visibility} on ${node.tagName.toLowerCase()}`);
      }
      if (cs.display === 'none') {
        reasons.push(`display:none on ${node.tagName.toLowerCase()}`);
      }
      node = node.parentElement;
    }
    if (opacityProduct <= 0.99) {
      reasons.push(`opacity product ${opacityProduct.toFixed(4)} <= 0.99`);
    }

    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (rect.width <= 0 || rect.height <= 0) {
      reasons.push(`zero size box (${rect.width.toFixed(1)}x${rect.height.toFixed(1)})`);
    }
    if (rect.left < -0.5 || rect.top < -0.5 || rect.right > vw + 0.5 || rect.bottom > vh + 0.5) {
      reasons.push(
        `box outside viewport [${rect.left.toFixed(1)}, ${rect.top.toFixed(1)}, ${rect.right.toFixed(1)}, ${rect.bottom.toFixed(1)}] vs ${vw}x${vh}`
      );
    }

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let hitInfo = null;
    if (cx >= 0 && cy >= 0 && cx <= vw && cy <= vh && rect.width > 0 && rect.height > 0) {
      const hit = document.elementFromPoint(cx, cy);
      const hitOk = Boolean(hit && (el === hit || el.contains(hit)));
      if (!hitOk) {
        const hitDesc = hit
          ? `${hit.tagName.toLowerCase()}${hit.id ? '#' + hit.id : ''}${typeof hit.className === 'string' && hit.className.trim() ? '.' + hit.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`
          : 'null';
        reasons.push(`elementFromPoint(${cx.toFixed(1)}, ${cy.toFixed(1)}) hit ${hitDesc}`);
        hitInfo = hitDesc;
      } else {
        hitInfo = hit.tagName.toLowerCase();
      }
    }

    return {
      ok: reasons.length === 0,
      reasons,
      details: {
        opacityProduct: Number(opacityProduct.toFixed(4)),
        rect: {
          left: Math.round(rect.left * 10) / 10,
          top: Math.round(rect.top * 10) / 10,
          right: Math.round(rect.right * 10) / 10,
          bottom: Math.round(rect.bottom * 10) / 10,
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10
        },
        viewport: { vw, vh },
        hit: hitInfo
      }
    };
  };

  if (typeof target === 'string') {
    const loc = page.locator(target).first();
    const count = await loc.count();
    if (count === 0) {
      return { ok: false, reasons: [`selector not found: ${target}`], details: null };
    }
    return loc.evaluate(checkFn);
  }
  return target.evaluate(checkFn);
}

export async function noOverflowX(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const scrollWidth = doc.scrollWidth;
    const innerWidth = window.innerWidth;
    return {
      ok: scrollWidth <= innerWidth,
      scrollWidth,
      innerWidth,
      overflow: Math.max(0, scrollWidth - innerWidth)
    };
  });
}

export function consoleErrors(page) {
  const errors = [];
  const onConsole = (msg) => {
    if (msg.type() === 'error') {
      errors.push({ type: 'console.error', text: msg.text(), location: msg.location()?.url || '' });
    }
  };
  const onPageError = (err) => {
    errors.push({ type: 'pageerror', text: err.message, location: '' });
  };
  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  return {
    list: () => errors.slice(),
    clear: () => {
      errors.length = 0;
    },
    detach: () => {
      page.off('console', onConsole);
      page.off('pageerror', onPageError);
    }
  };
}

export async function shot(page, name, options = {}) {
  await fs.mkdir(SHOTS_DIR, { recursive: true });
  const safe = String(name).replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '');
  const filePath = path.join(SHOTS_DIR, safe.endsWith('.png') ? safe : `${safe}.png`);
  await page.screenshot({ path: filePath, fullPage: Boolean(options.fullPage) });
  return filePath;
}

export const helpers = { visible, noOverflowX, consoleErrors, shot };
