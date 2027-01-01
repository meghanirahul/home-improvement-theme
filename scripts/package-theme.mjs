import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const UNPACKED = path.join(DIST, 'unpacked');
const ZIP_PATH = path.join(DIST, 'ironwood.zip');

const THEME_DIRS = ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];

const BANNED_PATTERNS = [
  { label: 'shopify:// URL', re: /shopify:\/\// },
  { label: 'REMOVE-BEFORE-RELEASE marker', re: /REMOVE-BEFORE-RELEASE/ },
  { label: 'dev harness marker', re: /ironwood-harness|dev--harness|dev-harness/ },
  { label: 'dev store handle', re: /theme-dev-frptbhox|ironwood-main/ }
];

function stripJsonCommentHeader(raw) {
  return raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');
}

function copyDir(src, dest, excludeRel = null, rootRel = '') {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const rel = rootRel ? `${rootRel}/${entry.name}` : entry.name;
    if (excludeRel && excludeRel(rel)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d, excludeRel, rel);
    else fs.copyFileSync(s, d);
  }
}

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(p));
    else out.push(p);
  }
  return out;
}

function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(UNPACKED, { recursive: true });

  for (const dir of THEME_DIRS) {
    const src = path.join(ROOT, dir);
    if (!fs.existsSync(src)) throw new Error(`Missing theme directory: ${dir}`);
    const exclude = dir === 'templates' ? (rel) => /^page\.qa-\d+\.json$/.test(rel) : null;
    copyDir(src, path.join(UNPACKED, dir), exclude);
  }

  // 1. Replace templates/index.json from release/templates/index.json
  const releaseIndex = path.join(ROOT, 'release', 'templates', 'index.json');
  if (!fs.existsSync(releaseIndex)) throw new Error('Missing release/templates/index.json');
  fs.copyFileSync(releaseIndex, path.join(UNPACKED, 'templates', 'index.json'));

  // 2. Clean sections/header-group.json on the copy (menu main-menu, no test promos)
  const headerGroupPath = path.join(UNPACKED, 'sections', 'header-group.json');
  const headerGroup = JSON.parse(stripJsonCommentHeader(fs.readFileSync(headerGroupPath, 'utf8')));
  if (headerGroup.sections?.header) {
    headerGroup.sections.header.settings = {
      ...(headerGroup.sections.header.settings || {}),
      menu: 'main-menu'
    };
    delete headerGroup.sections.header.blocks;
    delete headerGroup.sections.header.block_order;
  }
  fs.writeFileSync(headerGroupPath, JSON.stringify(headerGroup, null, 2) + '\n', 'utf8');

  // 3. Export single launch preset "Ironwood" (from Foundry values) on the dist copy only
  const settingsDataPath = path.join(UNPACKED, 'config', 'settings_data.json');
  const settingsData = JSON.parse(stripJsonCommentHeader(fs.readFileSync(settingsDataPath, 'utf8')));
  if (!settingsData.presets?.Foundry) throw new Error('Preset "Foundry" missing from config/settings_data.json');
  const cleanSettings = {
    current: 'Ironwood',
    presets: {
      Ironwood: settingsData.presets.Foundry
    }
  };
  fs.writeFileSync(settingsDataPath, JSON.stringify(cleanSettings, null, 2) + '\n', 'utf8');

  // 4. Scan every copied file for BOMs and banned strings
  const failures = [];
  const files = walkFiles(UNPACKED);
  for (const file of files) {
    const rel = path.relative(UNPACKED, file);
    const buf = fs.readFileSync(file);
    if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
      failures.push(`${rel}: UTF-8 BOM detected`);
    }
    const text = buf.toString('utf8');
    for (const rule of BANNED_PATTERNS) {
      if (rule.re.test(text)) failures.push(`${rel}: contains ${rule.label}`);
    }
  }
  if (failures.length > 0) {
    console.error('[package-theme] FAILED checks on unpacked copy:');
    for (const f of failures) console.error('  -', f);
    process.exit(1);
  }
  console.log(`[package-theme] Clean scan passed (${files.length} files, 0 BOMs, 0 banned strings).`);

  // 5. Run shopify theme check on unpacked copy
  console.log('[package-theme] Running shopify theme check on dist/unpacked...');
  execSync('shopify theme check', { cwd: UNPACKED, stdio: 'inherit' });

  // 6. Build dist/ironwood.zip from dist/unpacked contents
  if (process.platform === 'win32') {
    execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Compress-Archive -Path '${path.join(UNPACKED, '*')}' -DestinationPath '${ZIP_PATH}' -Force`
      ],
      { stdio: 'inherit' }
    );
  } else {
    execSync(`zip -rq "${ZIP_PATH}" .`, { cwd: UNPACKED, stdio: 'inherit' });
  }

  const stat = fs.statSync(ZIP_PATH);
  if (!stat.size) throw new Error('Generated zip is empty');
  console.log(`[package-theme] Built ${path.relative(ROOT, ZIP_PATH)} (${Math.round(stat.size / 1024)} KB).`);
}

main();
