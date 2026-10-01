// wiring-table enrichment plugin (v3 - inlined to avoid stale config bundling)
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { visit } from 'unist-util-visit';

const FNS = [
  ['gnd',  /\bgnd(row)?\b|\bground\b/i, '#1a1a1a', 'GND'],
  ['v33',  /\b3\.3v?\b|\b3v3\b|\bvv\b/i, '#d32f2f', '3.3V'],
  ['v5',   /\b5v\b/i, '#ef6c00', '5V'],
  ['vcc',  /\bvcc\b|\bvin\b|\bvsy?s\b/i, '#d32f2f', 'VCC'],
  ['sda',  /\bsda\b/i, '#1976d2', 'SDA'],
  ['scl',  /\bscl\b/i, '#f9a825', 'SCL'],
  ['mosi', /\bmosi\b/i, '#7b1fa2', 'MOSI'],
  ['miso', /\bmiso\b/i, '#546e7a', 'MISO'],
  ['sck',  /\bsck\b/i, '#388e3c', 'SCK'],
  ['clk',  /\bclk\b|\bclock\b/i, '#f9a825', 'CLK'],
  ['cs',   /\bcs\b|\bss\b/i, '#795548', 'CS'],
  ['rx',   /\brxd?\b/i, '#0097a7', 'RX'],
  ['tx',   /\btxd?\b/i, '#c2185b', 'TX'],
  ['gpio', /\bgpio\s?\d+\b|\bgp\d+\b/i, '#00838f', 'GPIO'],
  ['dpin', /\b[dD]\d{1,2}\b/, '#00695c', 'D-pin'],
  ['apin', /\b[aA]\d{1,2}\b/, '#00695c', 'A-pin'],
  ['trig', /\btrig\b/i, '#ef5350', 'TRIG'],
  ['echo', /\becho\b/i, '#5c6bc0', 'ECHO'],
  ['en',   /\ben\b|\benable\b/i, '#37474f', 'EN'],
  ['rst',  /\brst\b|\breset\b/i, '#4527a0', 'RST'],
  ['irq',  /\birq\b|\bint(errupt)?\b/i, '#f57f17', 'IRQ'],
  ['data', /\bdata\b|\bdat\b|\bdout\b|\bdin\b/i, '#0288d1', 'DATA'],
  ['pwm',  /\bpwm\b/i, '#e91e63', 'PWM'],
];

const cellFn = (text) => {
  for (const [fn, re, color, label] of FNS) if (re.test(text)) return { fn, color, label };
  return null;
};

const textOf = (node) => node.type === 'text' ? node.value
  : (node.children || []).map(textOf).join('');

function chipify(td, hit) {
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== 'text') { walk(child); return [child]; }
      const re = new RegExp(FNS.find(([fn]) => fn === hit.fn)[1].source, 'gi');
      const m = re.exec(child.value);
      if (!m) return [child];
      const out = [];
      if (m.index > 0) out.push({ type: 'text', value: child.value.slice(0, m.index) });
      out.push({
        type: 'element', tagName: 'code',
        properties: { className: ['pin-chip', `pf-${hit.fn}`], style: `--pc:${hit.color}` },
        children: [{ type: 'text', value: m[0] }],
      });
      if (m.index + m[0].length < child.value.length)
        out.push({ type: 'text', value: child.value.slice(m.index + m[0].length) });
      return out;
    });
  };
  walk(td);
}


// Components wiki: link the first prose mention of each known component name.
// Map of name -> slug is generated to this file as plain JSON text, parsed with JSON5-free JSON.parse.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function rehypeComponentLinks() {
  const map = JSON.parse(readFileSync(new URL('./wiki-comp-names.json', import.meta.url), 'utf8'));
  const entries = Object.entries(map).sort((a, b) => b[0].length - a[0].length);
  return (tree) => {
    const linked = new Set();
    const rx = (name) =>
      new RegExp('(^|[^A-Za-z0-9])(' + name.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + ')([^A-Za-z0-9]|$)', 'i');
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'p' || node._compLinked) return;
      for (const [name, slug] of entries) {
        if (linked.has(slug)) continue;
        let done = false;
        visit(node, 'text', (tn, _pos, tparent) => {
          if (done || !tparent || !tn || typeof tn.value !== 'string') return;
          const m = tn.value.match(rx(name));
          if (!m) return;
          // skip inside code ancestors
          let anc = tparent;
          while (anc) { if (anc.tagName === 'code') return; anc = anc._parent || anc.parent || null; }
          const start2 = tn.value.indexOf(m[2], m[1].length);
          const before = tn.value.slice(0, start2);
          const after = tn.value.slice(start2 + m[2].length);
          const parts = [];
          if (before) parts.push({ type: 'text', value: before });
          parts.push({ type: 'element', tagName: 'a', properties: { href: '/components/' + slug + '/' }, children: [{ type: 'text', value: m[2] }] });
          if (after) parts.push({ type: 'text', value: after });
          tparent.children.splice(tparent.children.indexOf(tn), 1, ...parts);
          linked.add(slug);
          done = true;
        });
        if (done) { node._compLinked = true; break; }
      }
    });
  };
}
function rehypeWiringTables() {
  return (tree) => {
    const edits = [];
    visit(tree, 'element', (node, _i, parent) => {
      if (node.tagName !== 'table' || !parent) return;
      const trs = (node.children || [])
        .filter((c) => c.tagName === 'thead' || c.tagName === 'tbody')
        .flatMap((s) => (s.children || []).filter((r) => r.tagName === 'tr'));
      if (trs.length < 2) return;

      let tokenCells = 0, totalCells = 0;
      const cellHits = [];
      for (const tr of trs) {
        for (const td of (tr.children || []).filter((c) => c.tagName === 'td' || c.tagName === 'th')) {
          totalCells++;
          const hit = cellFn(textOf(td));
          if (hit) { tokenCells++; cellHits.push({ tr, td, hit }); }
        }
      }
      if (totalCells < 4 || tokenCells < 3 || tokenCells / totalCells < 0.25) return;

      node.properties = node.properties || {};
      node.properties.className = [...new Set([...(node.properties.className || []), 'wiring-table'])];

      const rowFns = new Map();
      for (const { tr, td, hit } of cellHits) {
        td.properties = td.properties || {};
        td.properties.className = [...new Set([...(td.properties.className || []), `wf-${hit.fn}`])];
        chipify(td, hit);
        if (!rowFns.has(tr)) rowFns.set(tr, hit);
      }
      for (const tr of trs) {
        const hit = rowFns.get(tr);
        if (hit) {
          tr.properties = tr.properties || {};
          tr.properties.className = [...new Set([...(tr.properties.className || []), 'wf-row'])];
          tr.properties.style = `--wire:${hit.color}`;
        }
      }

      const present = new Map();
      for (const { hit } of cellHits) if (!present.has(hit.fn)) present.set(hit.fn, hit);
      const legend = {
        type: 'element', tagName: 'div',
        properties: { className: ['wire-legend'] },
        children: [
          { type: 'element', tagName: 'span', properties: { className: ['wl-title'] }, children: [{ type: 'text', value: 'Wire key: ' }] },
          ...[...present.values()].map((h) => ({
            type: 'element', tagName: 'span', properties: { className: ['wl-item'] },
            children: [
              { type: 'element', tagName: 'i', properties: { className: ['wl-dot'], style: `--c:${h.color}` }, children: [] },
              { type: 'text', value: h.label },
            ],
          })),
        ],
      };
      const idx = parent.children.indexOf(node);
      if (idx !== -1) edits.push({ parent, idx, legend });

    });
    for (const { parent, idx, legend } of edits) parent.children.splice(idx, 0, legend);
  };
}

export default defineConfig({
  site: 'https://ctrlaltbrian.com',
  integrations: [mdx(), sitemap()],
  markdown: {
    rehypePlugins: [rehypeComponentLinks, rehypeWiringTables],
    shikiConfig: { theme: 'github-dark-dimmed' },
  },
  build: { format: 'directory' },
});