// rehype-wiring-tables.mjs
// Build-time enrichment of wiring tables in tutorial markdown.
// Detects tables whose cells contain pin/power/bus tokens (GND, VCC, SDA, GPIO 22, D2...)
// and decorates them: color-coded pin chips, row function bars, and an auto legend.
// Purely presentational: never changes cell text.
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
  ['cs',   /\bcs\b|\bss\b|\bcs?s\b(?!-[a-z])/i, '#795548', 'CS'],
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
  ['data', /\bdata\b|\bdat\b|\bdout\b|\bdin\b|\bsda\b/i, '#0288d1', 'DATA'],
  ['pwm',  /\bpwm\b/i, '#e91e63', 'PWM'],
];

const cellFn = (text) => {
  for (const [fn, re, color, label] of FNS) {
    if (re.test(text)) return { fn, color, label };
  }
  return null;
};

let DEBUG_COUNT = 0;
export default function rehypeWiringTables() {
  return (tree) => {
    const edits = []; // {parent, index, figure}
    visit(tree, 'element', (node, _index, parent) => {
      if (node.tagName !== 'table' || !parent) return;
      const rows = (node.children || []).filter((c) => c.tagName === 'thead' || c.tagName === 'tbody');
      const trs = rows.flatMap((s) => (s.children || []).filter((r) => r.tagName === 'tr'));
      if (trs.length < 2) return;

      let tokenCells = 0;
      let totalCells = 0;
      const cellHits = []; // {td, hit}
      for (const tr of trs) {
        const cells = (tr.children || []).filter((c) => c.tagName === 'td' || c.tagName === 'th');
        for (const td of cells) {
          totalCells++;
          const hit = cellFn(textOf(td));
          if (hit) { tokenCells++; cellHits.push({ td, hit }); }
        }
      }
      if (totalCells < 4 || tokenCells < 3 || tokenCells / totalCells < 0.25) return;

      node.properties = node.properties || {};
      node.properties.className = [...new Set([...(node.properties.className || []), 'wiring-table', 'wt-v2-marker'])];

      // Decorate cells: chips + row bars
      const rowFns = new Map(); // tr -> first hit
      for (const { td, hit } of cellHits) {
        td.properties = td.properties || {};
        td.properties.className = [...new Set([...(td.properties.className || []), `wf-${hit.fn}`])];
        chipify(td, hit);
        const tr = findRow(trs, td);
        if (tr && !rowFns.has(tr)) rowFns.set(tr, hit);
      }
      for (const tr of trs) {
        const hit = rowFns.get(tr);
        if (hit) {
          tr.properties = tr.properties || {};
          tr.properties.className = [...new Set([...(tr.properties.className || []), 'wf-row'])];
          tr.properties.style = `--wire:${hit.color}`;
        }
      }

      // Legend + figure wrap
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

    // Apply edits: insert legend as a sibling right before the table
    if (process.env.WIRING_DEBUG && edits.length) {
      console.error('[wiring] edits:', edits.length, 'first idx:', edits[0].idx);
    }
    for (const { parent, idx, legend } of edits) {
      parent.children.splice(idx, 0, legend);
    }
  };
}

const findRow = (trs, td) => trs.find((tr) => (tr.children || []).includes(td));

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children || []).map(textOf).join('');
}

// Wrap token matches in <code class="pin-chip"> preserving surrounding text
function chipify(td, hit) {
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== 'text') { walk(child); return [child]; }
      const m = firstMatch(child.value, hit);
      if (!m) return [child];
      const out = [];
      if (m.before) out.push({ type: 'text', value: m.before });
      out.push({
        type: 'element', tagName: 'code',
        properties: { className: ['pin-chip', `pf-${hit.fn}`], style: `--pc:${hit.color}` },
        children: [{ type: 'text', value: m.match }],
      });
      if (m.after) out.push({ type: 'text', value: m.after });
      return out;
    });
  };
  walk(td);
}

function firstMatch(text, hit) {
  // use the fn's regex to find the first token occurrence in this text node
  const re = FNS.find(([fn]) => fn === hit.fn)[1];
  const g = new RegExp(re.source, 'gi');
  const m = g.exec(text);
  if (!m) return null;
  return { match: m[0], before: text.slice(0, m.index), after: text.slice(m.index + m[0].length) };
}