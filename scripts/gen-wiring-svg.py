#!/usr/bin/env python3
"""
gen-wiring-svg.py - Auto-generate breadboard-style wiring diagrams from tutorial markdown.

Parses the markdown wiring table of a tutorial and renders an SVG showing:
  - MCU board (left, with pin labels on its right edge)
  - Component module(s) (right, with pin labels on their left edge)
  - Color-coded wires between matching rows (GND=black, VCC/red, I2C/SPI/etc color-coded)

Usage:
  python scripts/gen-wiring-svg.py <tutorial.md> [--out <dir>] [--all]

Design notes:
  - Wiring tables come in shapes: 2-col (component|pin), 3-col (module|pin|pin), 4-col.
  - We only render the PRIMARY wiring table (first table under '## Wiring' / '## Connection').
  - Wire color heuristic from the MCU-side or component-side pin name:
      GND -> black, 3V3/3.3V/VCC -> red, 5V -> orange-red,
      SDA -> blue, SCL -> yellow, MOSI -> purple, MISO -> gray, SCK/CLK -> green,
      CS/SS -> brown, RX -> cyan, TX -> magenta, everything else -> dim gray.
  - Output: public/wiring/<slug>.svg (gitignored? no - commit so the static build picks it up)
"""
import glob
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TUT_DIR = os.path.join(ROOT, "src", "content", "tutorials")
OUT_DIR = os.path.join(ROOT, "public", "wiring")

WIRE_COLORS = {
    "gnd": "#1a1a1a",
    "3v3": "#d32f2f", "3.3v": "#d32f2f", "vcc": "#d32f2f", "vin": "#d32f2f", "vv": "#d32f2f",
    "5v": "#ef6c00",
    "sda": "#1976d2",
    "scl": "#fbc02d",
    "mosi": "#7b1fa2",
    "miso": "#616161",
    "sck": "#388e3c", "clk": "#fbc02d", "clk": "#fbc02d",
    "cs": "#795548", "ss": "#795548",
    "rx": "#0097a7", "rxd": "#0097a7",
    "tx": "#c2185b", "txd": "#c2185b",
    "d0": "#5d4037", "d1": "#5d4037", "d2": "#5d4037", "d3": "#5d4037",
    "d4": "#455a64", "d5": "#455a64",
    "gpio": "#00838f",
    "a0": "#00695c", "a1": "#00695c", "a2": "#00695c", "a3": "#00695c",
    "echo": "#5c6bc0", "trig": "#ef5350",
    "out": "#8d6e63", "in": "#8d6e63",
    "data": "#0288d1", "dio": "#0288d1", "dat": "#0288d1",
    "clk2": "#fbc02d",
    "irq": "#f57f17",
    "rst": "#4527a0",
    "en": "#37474f",
    "addr": "#8d6e63",
    "sleep": "#90a4ae",
    "pwm": "#e91e63",
}


def classify_wire(label: str) -> str:
    lab = label.lower().strip()
    lab = re.sub(r'[^a-z0-9.]', '', lab)
    # exact hits first
    if lab in WIRE_COLORS:
        return WIRE_COLORS[lab]
    # substring heuristics
    for key, color in WIRE_COLORS.items():
        if key in lab:
            return color
    return "#78909c"  # fallback gray-blue


PLATFORM_COLORS = {
    "esp32": "#249c47",        # ESP32 dev board green
    "arduino": "#00979c",      # Arduino teal
    "raspberry-pi": "#c51d4a", # RPi red
    "pico": "#b02d30",         # Pico red
}


def get_platform(frontmatter: str) -> str:
    m = re.search(r'^platform:\s*["\']?(\S+?)["\']?\s*$', frontmatter, re.M)
    return m.group(1) if m else "esp32"


def extract_ascii_wiring(md: str):
    """Parse ASCII wiring blocks like 'HC-SR04 VCC  -- Arduino 5V' from the wiring section.

    Returns (header, rows) in the same shape as extract_wiring_table, or None.
    Left/right column headers are inferred from the most common side prefixes.
    """
    m = re.search(r'##\s*(?:Wiring|Connection|Hook\w*)[^\n]*\n(.*?)(?=\n## )', md, re.S | re.I)
    if not m:
        return None
    body = m.group(1)
    pairs = []
    for line in body.splitlines():
        # strip code fences and list markers
        line = line.strip().strip('`').lstrip('-* ').strip()
        mm = re.match(r'^(.+?)\s+--+\s*(.+)$', line)
        if not mm:
            continue
        left, right = mm.group(1).strip(), mm.group(2).strip()
        if not left or not right:
            continue
        if '[' in left or '[' in right or '+--' in line or ']' in left:  # divider diagrams
            continue
        if len(left) > 26 or len(right) > 26:  # annotation, not a pin row
            continue
        pairs.append((left, right))
    if len(pairs) < 2:
        return None
    # Most common first-token on each side becomes the column header
    def first_token(s):
        return s.split()[0].strip(':')
    left_tok = Counter(first_token(l) for l, _ in pairs).most_common(1)[0][0]
    right_tok = Counter(first_token(r) for _, r in pairs).most_common(1)[0][0]
    # Strip the common prefix from pin labels for cleaner display
    rows = []
    for l, r in pairs:
        lp = l[len(left_tok):].strip() if l.startswith(left_tok) else l
        rp = r[len(right_tok):].strip() if r.startswith(right_tok) else r
        lp = lp.lstrip(' -').strip() or l
        rp = rp.lstrip(' -').strip() or r
        rows.append([lp, rp])
    return [left_tok, right_tok], rows


def extract_wiring_table(md: str):
    """Return (header_cells, rows) of the primary wiring table, or None."""
    m = re.search(r'##\s*(?:Wiring|Connection|Hook\w*)[^\n]*\n(.*?)(?=\n## )', md, re.S | re.I)
    if not m:
        return None
    body = m.group(1)
    tm = re.search(r'((?:^\|.*\|[ \t]*$\n?)+)', body, re.M)
    if not tm:
        return None
    lines = [l for l in tm.group(1).strip().splitlines() if l.strip()]
    if len(lines) < 3:
        return None
    header = [c.strip() for c in lines[0].strip().strip('|').split('|')]
    rows = []
    for line in lines[2:]:  # skip header + separator
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if len(cells) >= 2 and cells[0] not in ("---", ""):
            rows.append(cells)
    return header, rows


def esc(s: str) -> str:
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def classify_pin(pin: str):
    """Return (kind, label) for a pin string."""
    p = pin.lower()
    if "gnd" in p:
        return "gnd", pin
    if re.search(r'\b3\.?3\b|vcc|v\+|vin', p):
        return "vcc33", pin
    if re.search(r'\b5\s?v\b', p):
        return "vcc5", pin
    return "signal", pin


def render(slug: str, platform: str, header, rows) -> str:
    """Render an SVG wiring diagram. Returns SVG string."""
    BOARD_W = 240
    BOARD_H = 320
    PAD = 40
    ROW_H = 34
    W = PAD * 2 + BOARD_W * 2 + 220  # room for wire fan
    H = max(BOARD_H + PAD * 2, PAD * 2 + len(rows) * ROW_H + 120)

    title_color = PLATFORM_COLORS.get(platform, "#37474f")

    # Column interpretation: 2-col tables are (component_pin | mcu_pin).
    # 3+ col tables (module|pin1|pin2) we use first and last columns.
    left_col_hdr = header[0]
    right_col_hdr = header[-1]

    # Decide which column is the component (non-MCU). If header mentions the platform on the right, left=component.
    plat_words = {"esp32", "arduino", "pico", "raspberry", "pi", "rp2040", "mcu", "board"}
    right_is_mcu = any(w in right_col_hdr.lower() for w in plat_words) or \
                   any(w in right_col_hdr.lower() for w in ("connects to", "connect to", "esp32 pin", "gpio"))
    if right_is_mcu:
        comp_hdr, mcu_hdr = header[0], header[-1]
        comp_rows = [(r[0], r[-1]) for r in rows]
    else:
        comp_hdr, mcu_hdr = header[-1], header[0]
        comp_rows = [(r[-1], r[0]) for r in rows]

    # Rows whose "MCU-side" value is prose (e.g. 'load cell RED wire') are 3-device chains
    # the two-board renderer cannot draw honestly - drop them.
    comp_rows = [(c, m) for (c, m) in comp_rows if not re.search(r'wire|cell|resistor|divider|bus', m, re.I)]
    if len(comp_rows) < 2:
        return None  # not enough renderable rows
    n = len(comp_rows)

    # Layout BEFORE drawing: 11.5px labels need >=14px vertical pitch to stay
    # legible. Rows compress from 34px down to 14px; beyond that the boards and
    # canvas grow instead of stacking pins on one point (the old clamp bug).
    mcu_y = 80
    top = mcu_y + 60
    row_h = ROW_H if n * ROW_H <= (BOARD_H - 86) else max(14.0, (BOARD_H - 86) / n)
    needed = top + n * row_h + 40
    if needed > BOARD_H:
        BOARD_H = int(needed)
    H = max(BOARD_H + PAD * 2, H)

    parts = []
    parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
                 f'font-family="-apple-system, Segoe UI, Roboto, sans-serif">')
    parts.append(f'<rect width="{W}" height="{H}" fill="#fafbfc"/>')

    # Title
    parts.append(f'<text x="{PAD}" y="34" font-size="17" font-weight="700" fill="#1a1f28">'
                 f'Wiring: {esc(comp_hdr)} &#8596; {esc(mcu_hdr)}</text>')
    parts.append(f'<text x="{PAD}" y="54" font-size="11.5" fill="#6b7280">'
                 f'Auto-generated from the wiring table. Colors: red=3.3V, orange=5V, black=GND.</text>')

    # MCU board (left)
    mcu_x = PAD
    board_color = PLATFORM_COLORS.get(platform, "#37474f")
    parts.append(f'<rect x="{mcu_x}" y="{mcu_y}" width="{BOARD_W}" height="{BOARD_H}" rx="10" '
                 f'fill="{board_color}" stroke="#1b5e20" stroke-width="2"/>')
    parts.append(f'<text x="{mcu_x + BOARD_W/2}" y="{mcu_y + 30}" text-anchor="middle" '
                 f'font-size="15" font-weight="700" fill="#fff">{esc(platform.upper())}</text>')
    # decorative chip
    parts.append(f'<rect x="{mcu_x + BOARD_W/2 - 28}" y="{mcu_y + BOARD_H/2 - 22}" width="56" height="44" rx="4" '
                 f'fill="#263238"/>')
    parts.append(f'<circle cx="{mcu_x + BOARD_W/2 - 18}" cy="{mcu_y + BOARD_H/2 - 12}" r="2.5" fill="#78909c"/>')

    # Component module (right)
    comp_x = W - PAD - BOARD_W
    comp_y = 80
    parts.append(f'<rect x="{comp_x}" y="{comp_y}" width="{BOARD_W}" height="{BOARD_H}" rx="10" '
                 f'fill="#546e7a" stroke="#37474f" stroke-width="2"/>')
    parts.append(f'<text x="{comp_x + BOARD_W/2}" y="{comp_y + 30}" text-anchor="middle" '
                 f'font-size="14" font-weight="700" fill="#fff">{esc(comp_hdr[:24])}</text>')

    # Wire rows (row pitch was computed above, before the boards were drawn)
    y0 = top
    for i, (comp_pin, mcu_pin) in enumerate(comp_rows):
        y = y0 + i * row_h
        color = classify_color(mcu_pin, comp_pin)

        # pin pads on MCU right edge
        py = min(y, mcu_y + BOARD_H - 16)
        parts.append(f'<circle cx="{mcu_x + BOARD_W}" cy="{py}" r="5" fill="#ffc107"/>')
        mlabel = esc(mcu_pin[:15]) + ('...' if len(mcu_pin) > 15 else '')
        parts.append(f'<text x="{mcu_x + BOARD_W - 12}" y="{py + 4}" text-anchor="end" '
                     f'font-size="11.5" font-family="Consolas, monospace" fill="#fff">{mlabel}</text>')

        # pin pads on component left edge
        parts.append(f'<circle cx="{comp_x}" cy="{py}" r="5" fill="#ffc107"/>')
        clabel = esc(comp_pin[:17]) + ('...' if len(comp_pin) > 17 else '')
        parts.append(f'<text x="{comp_x + 12}" y="{py + 4}" '
                     f'font-size="11.5" font-family="Consolas, monospace" fill="#fff">{clabel}</text>')

        # wire: bow downward in the gap so wires are visually distinct
        x1 = mcu_x + BOARD_W + 6
        x2 = comp_x - 6
        mid = (x1 + x2) / 2
        sag = 14 + (i % 3) * 8  # vary the bow so overlapping wires are readable
        parts.append(f'<path d="M {x1} {py} C {mid} {py + sag}, {mid} {py + sag}, {x2} {py}" '
                     f'stroke="{color}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.9"/>')

    parts.append('</svg>')
    return "\n".join(parts)


def classify_color(mcu_pin: str, comp_pin: str) -> str:
    for candidate in (mcu_pin, comp_pin):
        c = classify_pin(candidate)[0]
        color = WIRE_COLORS.get(_norm(candidate))
        if color:
            return color
    # substring fallback
    for candidate in (mcu_pin, comp_pin):
        lab = _norm(candidate)
        for key, color in WIRE_COLORS.items():
            if key and key in lab:
                return color
    return "#78909c"


def _norm(s: str) -> str:
    return re.sub(r'[^a-z0-9.]', '', s.lower().strip())


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    targets = []
    if args:
        targets = [a if a.endswith(".md") else a + ".md" for a in args]
    else:
        targets = sorted(glob.glob(os.path.join(TUT_DIR, "*.md")))

    ok, skipped = 0, 0
    for path in targets:
        slug = os.path.basename(path)[:-3]
        md = open(path, encoding="utf-8").read()
        fm = md.split("---")[1] if md.startswith("---") else ""
        platform = get_platform(fm)
        tbl = extract_wiring_table(md) or extract_ascii_wiring(md)
        if not tbl:
            skipped += 1
            continue
        header, rows = tbl
        svg = render(slug, platform, header, rows)
        if not svg:
            skipped += 1
            continue
        out = os.path.join(OUT_DIR, slug + ".svg")
        open(out, "w", encoding="utf-8").write(svg)
        ok += 1
    print(f"generated {ok} wiring SVGs -> {OUT_DIR} (skipped {skipped} without a wiring table)")


if __name__ == "__main__":
    main()
