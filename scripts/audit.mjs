#!/usr/bin/env node
/**
 * Voice audit for the ctrlaltbrian tutorials site.
 *
 * Implements the rules from the voice-of-brian skill:
 *   - No em-dashes anywhere
 *   - No AI-slop phrases in body prose
 *   - Repetition tell caps (this is the part that..., etc.)
 *
 * Exits non-zero if any tutorial fails. Prints a report.
 *
 * Usage:
 *   npm run audit            # audit all tutorials
 *   node scripts/audit.mjs  # same
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const TUT_DIR = path.join(ROOT, 'src/content/tutorials');
const BOOKS_DIR = path.join(ROOT, 'src/content/books');
const COURSES_DIR = path.join(ROOT, 'src/content/courses');
const COMPONENTS_DIR = path.join(ROOT, 'src/content/components');

const EM_DASH = '\u2014';
const EN_DASH = '\u2013';

// Phrases that should never appear in body prose. Lower-case match.
// Defensive references inside blockquotes or don't-list sections are excluded
// by stripping lines that start with '>' or that are inside don't-list sections.
const AI_SLOP = [
  'in today\'s fast-paced world',
  'let\'s dive in',
  'unlock the power of',
  'elevate your',
  'the future of',
  'delve into',
  'harness the potential',
  'robust',           // common AI-tell; "robust solution", "robust performance"
  'seamless',
  'cutting-edge',
  'next-generation',
  'paradigm shift',
  'synergy',
  'synergize',
  'best-in-class',
  'world-class',
  'move the needle',
  'low-hanging fruit',
  'circle back',
  'streamline',
  'operationalize',
  'value-add',
  'ideate',
  'actionable insights',
  'thought leader',
  'leverage the power',
  'on a mission to',
  'i\'m passionate about',
  'i\'m excited to announce',
  'i cannot wait to',
  'furthermore,',
  'moreover,',
  'additionally,',
  'in conclusion,',
  'to summarize,',
  'in summary',
  'it is important to note',
  'as we navigate',
  'the realm of',
  'when it comes to',
  'innovative',       // borderline; allowed only in don't-list context
  'revolutionary',
  'game-changing',
];

// Brian's repetition tells — caps per tutorial.
const REPETITION_CAPS = {
  'this is the part that': 2,
  'the part I want to be honest about': 1,
  'the part I want this post to be about': 1,
  'is the part I have been': 3,
  'the part I': 4,            // umbrella count across all "the part I..." forms
  'strategic': 1,              // "strategic / strategy / strategically"
  'innovative': 0,             // banned outright
  'revolutionary': 0,          // banned outright
  'I cannot wait': 0,          // banned outright (AI excitement tell)
  'I\'m excited to': 0,        // banned outright
  'I am excited to': 0,        // banned outright
};

function stripFrontmatter(txt) {
  return txt.replace(/^---\n[\s\S]*?\n---\n/, '');
}

function stripCodeFences(txt) {
  return txt.replace(/```[\s\S]*?```/g, '');
}

function stripDefensive(txt) {
  // Strip blockquotes
  txt = txt.split('\n').filter((l) => !l.trim().startsWith('>')).join('\n');
  // Strip sections labeled as don't-lists
  const dontLabels = /^(what i will not do|veto on sight|banned|what is not in this|things i will not|slop don'?t-?list|ai slop don't-list)/i;
  const lines = txt.split('\n');
  const out = [];
  let inDont = false;
  for (const line of lines) {
    if (dontLabels.test(line.trim())) {
      inDont = !inDont;
      continue;
    }
    if (inDont) continue;
    out.push(line);
  }
  return out.join('\n');
}

function lowerCaseMatch(haystack, needle) {
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

function auditFile(filePath) {
  const txt = fs.readFileSync(filePath, 'utf8');
  let body = stripFrontmatter(txt);
  body = stripCodeFences(body);
  body = stripDefensive(body);

  const issues = [];
  const lines = txt.split('\n');

  // 1. Em-dash count in whole file (any surface)
  const emCount = txt.split(EM_DASH).length - 1;
  if (emCount > 0) {
    issues.push({ kind: 'em-dash', count: emCount });
  }

  // 2. AI-slop hits in body prose (defensive references excluded)
  for (const phrase of AI_SLOP) {
    if (lowerCaseMatch(body, phrase)) {
      issues.push({ kind: 'ai-slop', phrase, count: countOccurrences(body, phrase) });
    }
  }

  // 3. Repetition tells in body prose
  // Note: more-specific tells (e.g. "the part I want to be honest about")
  // count separately. The "the part I" umbrella only counts *other*
  // "the part I..." constructions, so the caps add up rather than
  // double-counting.
  const lowerBody = body.toLowerCase();

  // Count the umbrella once, subtract the more-specific counts.
  const umbrellaRe = /\bthe part i\b/g;
  const umbrellaCount = (lowerBody.match(umbrellaRe) || []).length;
  const specificTells = [
    'the part I want to be honest about',
    'the part I want this post to be about',
    'the part I want to recommend',
    'the part I want to share',
    'the part I have been',
    'is the part I have been',
  ];
  let specificTotal = 0;
  for (const s of specificTells) {
    const re = new RegExp(escapeRegExp(s), 'gi');
    specificTotal += (lowerBody.match(re) || []).length;
  }
  const otherPartI = umbrellaCount - specificTotal;

  for (const [tell, cap] of Object.entries(REPETITION_CAPS)) {
    if (tell === 'the part I') {
      if (otherPartI > cap) {
        issues.push({ kind: 'repetition', tell, count: otherPartI, cap });
      }
      continue;
    }
    const re = new RegExp(escapeRegExp(tell), 'gi');
    const matches = lowerBody.match(re);
    const count = matches ? matches.length : 0;
    if (count > cap) {
      issues.push({ kind: 'repetition', tell, count, cap });
    }
  }

  // 4. Length sanity: title <= 90 chars, description 40-220
  const fm = txt.match(/^---\n([\s\S]*?)\n---/);
  if (fm) {
    const t = fm[1].match(/^title:\s*"?(.+?)"?\s*$/m);
    const d = fm[1].match(/^description:\s*"?(.+?)"?\s*$/m);
    if (t && t[1].length > 90) issues.push({ kind: 'title-length', len: t[1].length });
    if (d) {
      if (d[1].length < 40) issues.push({ kind: 'desc-too-short', len: d[1].length });
      if (d[1].length > 220) issues.push({ kind: 'desc-too-long', len: d[1].length });
      // Detect template placeholders that "look real" by length but are not.
      if (/FILL IN|^placeholder|TODO:|^TBD\b/i.test(d[1])) {
        issues.push({ kind: 'desc-template', snippet: d[1].slice(0, 60) });
      }
    }
  }

  // 5. Body word-count floor (catches stub tutorials with empty bodies).
  // Frontmatter ends at the closing `---`. After that, count words in the
  // body. The scaffolder's template body is ~250 words; real tutorials are
  // 600+. Anything under 400 words is a placeholder.
  const bodyMatch = txt.match(/^---[\s\S]*?\n---\r?\n([\s\S]*)$/);
  if (bodyMatch) {
    const body = bodyMatch[1];
    const wordCount = body.split(/\s+/).filter(Boolean).length;
    if (wordCount < 400) {
      issues.push({ kind: 'body-too-short', words: wordCount });
    }
  }

  return { file: filePath, issues };
}

function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function countOccurrences(haystack, needle) {
  if (!needle) return 0;
  const re = new RegExp(escapeRegExp(needle), 'gi');
  return (haystack.match(re) || []).length;
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) return walk(p);
    if (f.endsWith('.md')) return [p];
    return [];
  });
}

const targets = [...walk(TUT_DIR), ...walk(BOOKS_DIR), ...walk(COURSES_DIR), ...walk(COMPONENTS_DIR)];
const reports = targets.map(auditFile).filter((r) => r.issues.length > 0);

if (reports.length === 0) {
  console.log(`\u2713 Voice audit clean. ${targets.length} files checked.`);
  process.exit(0);
}

console.log(`Voice audit found issues in ${reports.length} of ${targets.length} files:\n`);
let totalIssues = 0;
for (const r of reports) {
  const rel = path.relative(ROOT, r.file);
  console.log(`  ${rel}`);
  for (const i of r.issues) {
    totalIssues++;
    if (i.kind === 'em-dash') {
      console.log(`    em-dash: ${i.count} occurrence(s)`);
    } else if (i.kind === 'ai-slop') {
      console.log(`    ai-slop: "${i.phrase}" (${i.count}x)`);
    } else if (i.kind === 'repetition') {
      console.log(`    repetition: "${i.tell}" ${i.count}x exceeds cap of ${i.cap}`);
    } else if (i.kind === 'title-length') {
      console.log(`    title: ${i.len} chars (> 90)`);
    } else if (i.kind === 'desc-too-short') {
      console.log(`    description: ${i.len} chars (< 40)`);
    } else if (i.kind === 'desc-too-long') {
      console.log(`    description: ${i.len} chars (> 220)`);
    }
  }
}
console.log(`\n${totalIssues} total issues. Run \`npm run audit:fix\` to auto-fix the em-dashes and AI-slop phrases.`);
process.exit(1);
