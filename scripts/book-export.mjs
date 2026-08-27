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

// ---------- Load book frontmatter ----------
const bookFile = path.join(BOOKS, `${bookSlug}.md`);
if (!fs.existsSync(bookFile)) {
  console.error(`Book not found: ${bookFile}`);
  process.exit(1);
}

const bookRaw = fs.readFileSync(bookFile, 'utf8');
const fmMatch = bookRaw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
if (!fmMatch) {
  console.error(`No frontmatter in ${bookFile}`);
  process.exit(1);
}

const fm = {};
for (const line of fmMatch[1].split('\n')) {
  const m = line.match(/^(\w+):\s*(.+)$/);
  if (m) {
    let v = m[2].trim();
    if (v.startsWith('[')) {
      v = v.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, ''));
    } else if (v.startsWith('"') || v.startsWith("'")) {
      v = v.slice(1, -1);
    }
    fm[m[1]] = v;
  }
}

console.log(`Book: ${fm.title || bookSlug}`);
console.log(`Tracks: ${(fm.tracks || []).join(', ') || '(none)'}`);

// ---------- Discover chapters by track ----------
const allTutorials = fs.readdirSync(TUTORIALS).filter(f => f.endsWith('.md'));
const chapters = [];

for (const file of allTutorials) {
  const raw = fs.readFileSync(path.join(TUTORIALS, file), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) continue;
  const tfm = {};
  for (const line of m[1].split('\n')) {
    const mm = line.match(/^(\w+):\s*(.+)$/);
    if (mm) {
      let v = mm[2].trim();
      if (v.startsWith('[')) {
        v = v.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, ''));
      } else if (v.startsWith('"') || v.startsWith("'")) {
        v = v.slice(1, -1);
      }
      tfm[mm[1]] = v;
    }
  }
  if (!tfm.bookIds) continue;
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
const bookBody = fmMatch[2].replace(/^#\s.*?\n/, '').trim();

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
combined.push(bookBody);
combined.push('');
combined.push('---');
combined.push('');
combined.push('# Chapters');
combined.push('');

for (const c of chapters) {
  const raw = fs.readFileSync(c.file, 'utf8');
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '').trim();
  combined.push('---');
  combined.push('');
  combined.push(body);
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
  // Generate a minimal SVG-as-HTML cover that Pandoc can convert.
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
  try {
    execFileSync('pandoc', [
      mdPath,
      '-o', path.join(DIST, `${bookSlug}.pdf`),
      '--pdf-engine=xelatex',
      '--toc',
      '--toc-depth=2',
      '-V', 'geometry:margin=1in',
      '-V', 'mainfont=Inter',
      '-V', 'monofont=JetBrains Mono',
      '--metadata', `title=${fm.title || bookSlug}`,
    ], { stdio: 'inherit' });
  } catch (e) {
    console.error('PDF build failed. Make sure xelatex is installed (TeX Live or MiKTeX).');
    console.error('Falling back to wkhtmltopdf or HTML output.');
    execFileSync('pandoc', [
      mdPath,
      '-o', path.join(DIST, `${bookSlug}.pdf`),
      '--toc',
      '--pdf-engine=wkhtmltopdf',
    ], { stdio: 'inherit' });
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

console.log(`\n✓ Built to ${DIST}/`);