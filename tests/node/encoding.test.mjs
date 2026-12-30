/**
 * encoding.test.mjs - UTF-8 encoding guardrail for theme text files.
 * Scans assets/, sections/, snippets/, templates/, layout/, locales/, config/:
 * - fatal UTF-8 decode
 * - no U+FFFD replacement characters
 * - no C1 control characters (U+0080..U+009F)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SCAN_DIRS = ['assets', 'sections', 'snippets', 'templates', 'layout', 'locales', 'config'];
const TEXT_EXTS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.liquid',
  '.json',
  '.svg',
  '.txt',
  '.md',
  '.yml',
  '.yaml',
  '.html',
  '.xml',
]);

// Known pre-existing offenders keyed by POSIX relative path -> expected count.
const KNOWN_DEBT = new Map();

function walkTextFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTextFiles(abs));
    } else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase())) {
      results.push(abs);
    }
  }
  return results;
}

function scanBuffer(buf, relPath) {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const issues = [];
  let text;

  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    issues.push(`${relPath}:1:1 contains UTF-8 BOM (EF BB BF)`);
  }

  try {
    text = decoder.decode(buf);
  } catch {
    const latinLines = buf.toString('latin1').split(/\r?\n/);
    latinLines.forEach((line, idx) => {
      const lineBuf = Buffer.from(line, 'latin1');
      try {
        decoder.decode(lineBuf);
      } catch {
        const badBytes = [];
        for (let i = 0; i < lineBuf.length; i += 1) {
          if (lineBuf[i] >= 0x80) {
            badBytes.push(`0x${lineBuf[i].toString(16).padStart(2, '0')}`);
          }
        }
        issues.push(`${relPath}:${idx + 1} invalid UTF-8 bytes [${badBytes.join(', ')}]`);
      }
    });
    text = buf.toString('utf8');
  }

  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (let i = 0; i < line.length; i += 1) {
      const cp = line.codePointAt(i);
      if (cp === 0xfeff) {
        issues.push(`${relPath}:${idx + 1}:${i + 1} contains U+FEFF BOM character`);
      } else if (cp === 0xfffd) {
        issues.push(`${relPath}:${idx + 1}:${i + 1} contains U+FFFD replacement character`);
      } else if (cp >= 0x80 && cp <= 0x9f) {
        issues.push(`${relPath}:${idx + 1}:${i + 1} contains C1 control U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);
      }
      if (cp > 0xffff) i += 1;
    }
  });

  return issues;
}

test('theme text files decode as valid UTF-8 with no U+FFFD or C1 controls', () => {
  const files = SCAN_DIRS.flatMap((dir) => walkTextFiles(path.join(ROOT, dir))).sort();
  assert.ok(files.length > 0, 'Expected at least one text file to scan');

  const unexpected = [];
  const staleDebt = [];
  let debtTotal = 0;

  for (const abs of files) {
    const rel = path.relative(ROOT, abs).replace(/\\/g, '/');
    const issues = scanBuffer(fs.readFileSync(abs), rel);
    const allowed = KNOWN_DEBT.get(rel) || 0;

    if (allowed > 0) {
      debtTotal += allowed;
      if (issues.length !== allowed) {
        staleDebt.push(`${rel}: expected KNOWN_DEBT=${allowed}, found ${issues.length}`);
      }
    } else if (issues.length > 0) {
      unexpected.push(...issues);
    }
  }

  console.log(`encoding: ${files.length} files scanned, ${debtTotal} KNOWN_DEBT, ${unexpected.length} finding(s)`);
  for (const item of unexpected) console.log(`  FINDING: ${item}`);
  for (const item of staleDebt) console.log(`  STALE_DEBT: ${item}`);

  assert.deepEqual(unexpected, []);
  assert.deepEqual(staleDebt, []);
});
