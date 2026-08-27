#!/usr/bin/env node
// scripts/book-export.mjs
//
// Build a PDF + EPUB from a book in src/content/books/.
//
// Usage:
//   node scripts/book-export.mjs <book-slug>           # builds PDF + EPUB to dist/books/
//   node scripts/book-export.mjs <book-slug> --pdf     # PDF only
//   node scripts/book-export.mjs <book-slug> --epub    # EPUB only
//
// Requires Pandoc 3.x in PATH.
// For PDF output, install one of: xelatex (TeX Live / MiKTeX), wkhtmltopdf, or weasyprint.
// Falls back to standalone HTML (open in browser > Save as PDF) if no engine is available.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT = path.join(ROOT, 'src/content');
const TUTORIALS = path.join(CONTENT, 'tutorials');
const BOOKS = path.join(CONTENT, 'books');
const DIST = path.join(ROOT, 'dist/books');

const args = process.argv.slice(2);
const bookSlug = args[0];
const flags = new Set(args.slice(1));
const pdfOnly = flags.has('--pdf');
const epubOnly = flags.has('--epub');

if (!bookSlug) {
  console.error('Usage: node scripts/book-export.mjs <book-slug> [--pdf|--epub]');
  process.exit(1);
}

// Split a string on LF or CRLF (handles Git CRLF-checkout files)
const splitLines = (s) => s.split(/\r?\n/);

// Strip a trailing \r if present (defense against CRLF files)
const stripCR = (s) => (s.endsWith('\r') ? s.slice(0, -1) : s);

// Parse a minimal YAML-ish frontmatter. Frontmatter format:
//   ---
//   key: value
//   listKey: [a, b, c]
//   quotedKey: "string with spaces"
//   ---
function parseFrontmatter(raw) {
  // Capture: (1) frontmatter content between the fences, (2) body after closing fence.
  const m = raw.match(/^---([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (!m) return { fm: null, body: raw };
  const fm = {};
  for (let line of splitLines(m[1])) {
    line = stripCR(line);
    const mm = line.match(/^(\w+):\s*(.+)$/);
    if (!mm) continue;
    let v = mm[2].trim();
    if (v.startsWith('[')) {
      v = v.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''));
    } else if (v.startsWith('"') || v.startsWith("'")) {
      v = v.slice(1, -1);
    }
    fm[mm[1]] = v;
  }
  return { fm, body: m[2] };
}

// ---------- Load book ----------
const bookFile = path.join(BOOKS, `${bookSlug}.md`);
if (!fs.existsSync(bookFile)) {
  console.error(`Book not found: ${bookFile}`);
  process.exit(1);
}

const { fm, body: bookBody } = parseFrontmatter(fs.readFileSync(bookFile, 'utf8'));
if (!fm) {
  console.error(`No frontmatter in ${bookFile}`);
  process.exit(1);
}

console.log(`Book: ${fm.title || bookSlug}`);
console.log(`Tracks: ${(fm.tracks || []).join(', ') || '(none)'}`);

// ---------- Discover chapters by bookIds ----------
const allTutorials = fs.readdirSync(TUTORIALS).filter((f) => f.endsWith('.md'));
const chapters = [];

for (const file of allTutorials) {
  const { fm: tfm } = parseFrontmatter(fs.readFileSync(path.join(TUTORIALS, file), 'utf8'));
  if (!tfm || !tfm.bookIds) continue;
  if (!Array.isArray(tfm.bookIds)) tfm.bookIds = [tfm.bookIds];
  if (!tfm.bookIds.includes(bookSlug)) continue;
  chapters.push({
    file: path.join(TUTORIALS, file),
    title: tfm.title || file,
    description: tfm.description || '',
    platform: tfm.platform || 'general',
    track: tfm.track || 'misc',
    time: tfm.time || '',
    pubDate: tfm.pubDate || '',
  });
}

console.log(`Chapters found: ${chapters.length}`);

if (chapters.length === 0) {
  console.error(`No chapters discovered for book "${bookSlug}". Check bookIds on tutorials.`);
  process.exit(1);
}

// ---------- Build combined markdown ----------
const cleanedBody = bookBody.replace(/^#\s.*?\n/, '').trim();

const combined = [];
combined.push('---');
combined.push('title: "' + (fm.title || bookSlug) + '"');
combined.push('subtitle: "' + (fm.subtitle || '') + '"');
combined.push('author: "Brian Ackerman"');
combined.push('date: "' + new Date().toISOString().slice(0, 10) + '"');
combined.push('---');
combined.push('');
combined.push('# ' + (fm.title || bookSlug));
if (fm.subtitle) combined.push('## ' + fm.subtitle);
combined.push('');
combined.push(cleanedBody);
combined.push('');
combined.push('---');
combined.push('');
combined.push('# Chapters');
combined.push('');

for (const c of chapters) {
  const { body } = parseFrontmatter(fs.readFileSync(c.file, 'utf8'));
  combined.push('---');
  combined.push('');
  combined.push(body.trim());
  combined.push('');
}

const combinedMd = combined.join('\n');

// Write intermediate file for debugging
fs.mkdirSync(DIST, { recursive: true });
const mdPath = path.join(DIST, `${bookSlug}-combined.md`);
fs.writeFileSync(mdPath, combinedMd);
console.log(`Combined markdown: ${mdPath}`);

// ---------- Cover ----------
const coverPath = path.join(DIST, `${bookSlug}-cover.png`);
const coverTemplate = path.join(DIST, `${bookSlug}-cover.html`);
if (!fs.existsSync(coverPath)) {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2400" viewBox="0 0 1600 2400">
  <rect width="1600" height="2400" fill="${fm.color || '#0f1115'}"/>
  <text x="800" y="1100" text-anchor="middle" fill="#e6e9ef" font-family="sans-serif" font-size="120" font-weight="700">${(fm.title || bookSlug).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
  <text x="800" y="1280" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="56">${(fm.subtitle || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
  <text x="800" y="2200" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="40">Brian Ackerman</text>
</svg>`;
  fs.writeFileSync(coverTemplate, `<!DOCTYPE html><html><body style="margin:0">${svg}</body></html>`);
}

// ---------- Run Pandoc ----------
const buildPdf = !epubOnly;
const buildEpub = !pdfOnly;

if (buildPdf) {
  console.log('\nBuilding PDF...');
  const engines = [
    { engine: 'xelatex', args: ['--pdf-engine=xelatex', '-V', 'geometry:margin=1in', '-V', 'mainfont=Inter', '-V', 'monofont=JetBrains Mono'] },
    { engine: 'wkhtmltopdf', args: ['--pdf-engine=wkhtmltopdf'] },
    { engine: 'weasyprint', args: ['--pdf-engine=weasyprint'] },
  ];
  let built = false;
  for (const e of engines) {
    try {
      console.log(`  trying ${e.engine}...`);
      execFileSync('pandoc', [
        mdPath,
        '-o', path.join(DIST, `${bookSlug}.pdf`),
        '--toc',
        '--toc-depth=2',
        ...e.args,
        '--metadata', `title=${fm.title || bookSlug}`,
      ], { stdio: 'pipe' });
      console.log(`  ${e.engine} succeeded`);
      built = true;
      break;
    } catch (err) {
      console.log(`  ${e.engine} not available, skipping`);
    }
  }
  if (!built) {
    console.log('\nNo PDF engine available; falling back to HTML output.');
    execFileSync('pandoc', [
      mdPath,
      '-o', path.join(DIST, `${bookSlug}.html`),
      '--standalone',
      '--toc',
      '--toc-depth=2',
      '--metadata', `title=${fm.title || bookSlug}`,
      '--css', 'data:text/css,' + encodeURIComponent(`
        body { font-family: Georgia, serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; color: #14181f; }
        h1, h2, h3 { line-height: 1.25; margin-top: 2rem; }
        h1 { font-size: 2.2rem; border-bottom: 2px solid #ccc; padding-bottom: 0.5rem; }
        h2 { font-size: 1.5rem; border-bottom: 1px solid #ddd; padding-bottom: 0.3rem; margin-top: 3rem; page-break-before: always; }
        p { margin: 0 0 1rem; }
        code { background: #f6f7f9; padding: 0.1rem 0.3rem; border-radius: 3px; font-size: 0.9em; }
        pre { background: #0f1115; color: #e6e9ef; padding: 1rem; border-radius: 4px; overflow-x: auto; page-break-inside: avoid; }
        pre code { background: transparent; padding: 0; color: inherit; }
        @media print { .new-chapter { page-break-before: always; } }
      `),
    ], { stdio: 'inherit' });
    console.log(`\nOpen ${DIST}/${bookSlug}.html in a browser and use Print > Save as PDF.`);
  }
}

if (buildEpub) {
  console.log('\nBuilding EPUB...');
  execFileSync('pandoc', [
    mdPath,
    '-o', path.join(DIST, `${bookSlug}.epub`),
    '--toc',
    '--toc-depth=2',
    '--metadata', `title=${fm.title || bookSlug}`,
  ], { stdio: 'inherit' });
}