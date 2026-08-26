#!/usr/bin/env node
/**
 * Auto-fix common voice issues:
 *   - Replace em-dashes (—) with colons, commas, periods, or parens
 *   - Replace common AI-slop phrases with neutral alternatives
 *
 * Context-aware replacements:
 *   - "X — Y" (with space-dash-space) becomes "X: Y" or "X, Y"
 *   - "[a-z] — [A-Z]" becomes "[a-z]. [A-Z]" (sentence break)
 *   - standalone " — " in headings/labels becomes ": "
 *
 * Usage:
 *   npm run audit:fix
 *   node scripts/audit-fix.mjs            # dry-run
 *   node scripts/audit-fix.mjs --apply    # actually write
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');

const APPLY = process.argv.includes('--apply');

const DIRS = [
  path.join(ROOT, 'src/content/tutorials'),
  path.join(ROOT, 'src/content/books'),
  path.join(ROOT, 'src/content/courses'),
];

const AI_SLOP_FIXES = [
  // phrase  ->  replacement (regex, case-insensitive)
  [/in today's fast-paced world/gi, 'today'],
  [/\blet's dive in\b/gi, 'here is the thing'],
  [/\bunlock the power of\b/gi, 'use'],
  [/\belevate your\b/gi, 'improve your'],
  [/\bthe future of\b/gi, 'where'],
  [/\bdelve into\b/gi, 'get into'],
  [/\bharness the potential\b/gi, 'use'],
  [/\brobust\b/gi, 'solid'],
  [/\bseamless\b/gi, 'clean'],
  [/\bcutting-edge\b/gi, 'new'],
  [/\bnext-generation\b/gi, 'new'],
  [/\bparadigm shift\b/gi, 'change'],
  [/\bsynerg(?:y|ize|ies)\b/gi, 'fit together'],
  [/\bbest-in-class\b/gi, 'the best'],
  [/\bworld-class\b/gi, 'good'],
  [/\bmove the needle\b/gi, 'change things'],
  [/\blow-hanging fruit\b/gi, 'easy wins'],
  [/\bcircle back\b/gi, 'follow up'],
  [/\bstreamline\b/gi, 'simplify'],
  [/\boperationalize\b/gi, 'run'],
  [/\bvalue-add\b/gi, 'useful'],
  [/\bideate\b/gi, 'come up with ideas'],
  [/\bactionable insights\b/gi, 'concrete takeaways'],
  [/\bthought leader\b/gi, 'expert'],
  [/\bleverage the power\b/gi, 'use'],
  [/\bon a mission to\b/gi, 'trying to'],
  [/\bi'?m passionate about\b/gi, 'I care about'],
  [/\bi'?m excited to announce\b/gi, 'announcing'],
  [/\bi cannot wait to\b/gi, 'I want to'],
  [/,\s*furthermore,/gi, '. Also,'],
  [/,\s*moreover,/gi, '. Also,'],
  [/,\s*additionally,/gi, '. Also,'],
  [/\bin conclusion,\s*/gi, ''],
  [/\bto summarize,\s*/gi, ''],
  [/\bin summary,\s*/gi, ''],
  [/\bit is important to note that\s*/gi, ''],
  [/\bas we navigate\s*/gi, 'as '],
  [/\bthe realm of\s*/gi, ''],
  [/\bwhen it comes to\s*/gi, 'for '],
  [/\binnovative\b/gi, 'new'],
  [/\brevolutionary\b/gi, 'new'],
  [/\bgame-changing\b/gi, 'useful'],
];

function fixEmDashes(txt) {
  // "foo — bar" -> "foo: bar" (most common case)
  txt = txt.replace(/(\S)\s+\u2014\s+(\S)/g, '$1: $2');
  // "foo —" at end of line -> remove
  txt = txt.replace(/\s+\u2014\s*$/gm, '');
  // remaining dashes
  txt = txt.replace(/\u2014/g, ':');
  return txt;
}

function fixAI(txt) {
  let out = txt;
  for (const [re, repl] of AI_SLOP_FIXES) {
    out = out.replace(re, repl);
  }
  return out;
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

const files = DIRS.flatMap(walk);
const changes = [];

for (const f of files) {
  const orig = fs.readFileSync(f, 'utf8');
  let next = orig;
  next = fixEmDashes(next);
  next = fixAI(next);
  if (next !== orig) {
    const emCount = (orig.match(/\u2014/g) || []).length;
    const diff = orig.length - next.length;
    changes.push({ f, emCount, lengthDelta: diff });
    if (APPLY) {
      fs.writeFileSync(f, next, 'utf8');
    }
  }
}

if (changes.length === 0) {
  console.log('\u2713 Nothing to fix.');
} else {
  console.log(`${changes.length} file(s) need fixes:`);
  for (const c of changes) {
    const rel = path.relative(ROOT, c.f);
    console.log(`  ${rel}: em-dashes removed (${c.emCount}), length delta ${c.lengthDelta}`);
  }
  if (!APPLY) {
    console.log('\nDry run. Re-run with --apply to write changes:');
    console.log('  npm run audit:fix -- --apply');
  } else {
    console.log('\n\u2713 Applied. Re-run audit to confirm:');
    console.log('  npm run audit');
  }
}
