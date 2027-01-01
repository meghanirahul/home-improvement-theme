import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'docs', 'merchant');
const OUT = path.join(ROOT, 'docs', 'site');

const PAGES = [
  { md: 'README.md', html: 'index.html', title: 'Ironwood Theme Documentation' },
  { md: 'sections-and-settings.md', html: 'sections-and-settings.html', title: 'Sections and Settings' },
  { md: 'metafields.md', html: 'metafields.html', title: 'Metafields and Calculator' },
  { md: 'faq-and-support.md', html: 'faq-and-support.html', title: 'FAQ and Support' },
];

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  let out = esc(s);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const fixed = href.replace(/\.md(#.*)?$/, '.html$1').replace(/^README\.html/, 'index.html');
    return `<a href="${fixed}">${label}</a>`;
  });
  return out;
}

function mdToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inList = false;
  let inOl = false;
  let inTable = false;

  const closeBlocks = () => {
    if (inList) { out.push('</ul>'); inList = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
    if (inTable) { out.push('</tbody></table>'); inTable = false; }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) { closeBlocks(); continue; }

    if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (!inTable) {
        closeBlocks();
        out.push('<table><thead><tr>' + cells.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>');
        inTable = true;
        if (lines[i + 1] && /^\|\s*[-:]+/.test(lines[i + 1])) i++;
      } else {
        out.push('<tr>' + cells.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>');
      }
      continue;
    }

    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) { closeBlocks(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); continue; }

    const bq = line.match(/^>\s*(.+)$/);
    if (bq) { closeBlocks(); out.push(`<blockquote><p>${inline(bq[1])}</p></blockquote>`); continue; }

    const ul = line.match(/^\s*[-*]\s+(.+)$/);
    if (ul) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (inTable) { out.push('</tbody></table>'); inTable = false; }
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(ul[1])}</li>`);
      continue;
    }

    const ol = line.match(/^\s*\d+\.\s+(.+)$/);
    if (ol) {
      if (inList) { out.push('</ul>'); inList = false; }
      if (inTable) { out.push('</tbody></table>'); inTable = false; }
      if (!inOl) { out.push('<ol>'); inOl = true; }
      out.push(`<li>${inline(ol[1])}</li>`);
      continue;
    }

    closeBlocks();
    out.push(`<p>${inline(line)}</p>`);
  }
  closeBlocks();
  return out.join('\n');
}

const CSS = `
:root { color-scheme: light; --bg: #F4F1EB; --surface: #E9E4DA; --ink: #17191A; --muted: #4A4F50; --accent: #1F3A33; --copper: #B87333; --border: #D8D1C3; }
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
header { background: var(--accent); color: var(--bg); padding: 1rem 1.5rem; }
header nav { max-width: 960px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
header strong { margin-right: auto; letter-spacing: 0.04em; }
header a { color: var(--bg); text-decoration: none; font-size: 0.95rem; border-bottom: 2px solid transparent; }
header a:hover, header a[aria-current="page"] { border-bottom-color: var(--copper); }
main { max-width: 960px; margin: 0 auto; padding: 2rem 1.5rem 4rem; }
h1, h2, h3 { line-height: 1.2; color: var(--ink); }
h1 { font-size: 2rem; border-bottom: 2px solid var(--border); padding-bottom: 0.5rem; }
h2 { margin-top: 2rem; font-size: 1.4rem; }
code { background: var(--surface); padding: 0.1rem 0.35rem; font-size: 0.9em; }
table { width: 100%; border-collapse: collapse; margin: 1rem 0; background: #fff; }
th, td { border: 1px solid var(--border); padding: 0.5rem 0.75rem; text-align: left; }
th { background: var(--surface); }
blockquote { margin: 1rem 0; padding: 0.75rem 1rem; background: var(--surface); border-left: 4px solid var(--copper); }
form { display: grid; gap: 1rem; max-width: 600px; padding: 1.5rem; background: #fff; border: 1px solid var(--border); margin-top: 1.5rem; }
label { display: grid; gap: 0.3rem; font-weight: 600; font-size: 0.95rem; }
input, textarea { font: inherit; padding: 0.6rem; border: 1px solid #6B7071; background: #fff; color: var(--ink); }
button { background: var(--accent); color: var(--bg); border: 0; padding: 0.75rem 1.25rem; font: inherit; font-weight: 600; cursor: pointer; justify-self: start; }
footer { border-top: 1px solid var(--border); padding: 1.5rem; text-align: center; color: var(--muted); font-size: 0.875rem; }
`;

const SUPPORT_FORM = `
<section id="support-form">
  <h2>Contact Support</h2>
  <p>Template form specification for GitHub Pages deployment. Connect the form <code>action</code> attribute to your support provider (auto-reply confirms receipt and our two-business-day response window).</p>
  <form action="#" method="post" enctype="multipart/form-data">
    <label>Name <input type="text" name="name" required autocomplete="name"></label>
    <label>Email <input type="email" name="email" required autocomplete="email"></label>
    <label>Store URL <input type="url" name="store_url" required placeholder="https://your-store.myshopify.com"></label>
    <label>Problem description <textarea name="description" rows="5" required placeholder="Steps to reproduce, affected section or template, and device details"></textarea></label>
    <label>File attachment (optional) <input type="file" name="attachment" accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"></label>
    <button type="submit">Send request</button>
  </form>
</section>
`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'style.css'), CSS.trim() + '\n', 'utf8');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '', 'utf8');

for (const page of PAGES) {
  const md = fs.readFileSync(path.join(SRC, page.md), 'utf8');
  let body = mdToHtml(md);
  if (page.md === 'faq-and-support.md') body += '\n' + SUPPORT_FORM;
  const nav = PAGES.map((p) => `<a href="${p.html}"${p.html === page.html ? ' aria-current="page"' : ''}>${p.title.replace('Ironwood Theme Documentation', 'Home')}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)} - Ironwood</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <nav aria-label="Documentation">
      <strong>Ironwood Docs</strong>
      ${nav}
    </nav>
  </header>
  <main>
${body}
  </main>
  <footer>Ironwood Theme v1.0.0 documentation</footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, page.html), html, 'utf8');
}
console.log(`Built ${PAGES.length} docs pages in docs/site/`);
