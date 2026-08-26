#!/usr/bin/env node
/**
 * Scaffold a new tutorial with the correct frontmatter and section structure.
 *
 * Usage:
 *   npm run new-tutorial -- esp32 bme280 "ESP32: read a BME280" sensors
 *   npm run new-tutorial -- --list
 *
 * The scaffold produces a tutorial that is auditable and consistent with the
 * 30 existing ones. Pass --list to see the cluster checklist.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const TUT_DIR = path.join(ROOT, 'src/content/tutorials');

const PLATFORMS = ['esp32', 'arduino', 'raspberry-pi', 'pico', 'general'];
const TRACKS = ['foundations', 'sensors', 'outputs', 'connectivity', 'power', 'projects', 'tools'];
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

const CHECKLIST = `
# Tutorial cluster checklist

The plan file at ~/.hermes/plans/2026-08-26_120000-ctrlaltbrian-tutorials-site.md
has the full list. Here is the priority order for the next batch:

## ESP32 — foundations
- esp32: install the ESP32 board package and toolchain
- esp32: the boot button and boot pins
- esp32: GPIO basics
- esp32: analog read with the ADC
- esp32: PWM with LEDC

## ESP32 — sensors
- esp32: read a BME280
- esp32: read a DS18B20 with OneWire
- esp32: read an MPU6050 over I2C

## ESP32 — outputs
- esp32: drive a servo with LEDC
- esp32: drive a stepper with A4988

## ESP32 — connectivity
- esp32: BLE peripheral
- esp32: BLE central
- esp32: HTTPS with root CA

## ESP32 — power
- esp32: dev boards vs bare modules
- esp32: 18650 with TP4056

## ESP32 — projects
- esp32 project: weather station
- esp32 project: plant monitor
- esp32 project: garage door + Telegram

## Arduino
- arduino: install the IDE
- arduino: read the datasheet
- arduino: DHT22
- arduino: HC-SR04
- arduino: ESP8266 as Wi-Fi bridge
- arduino: deep sleep

## Raspberry Pi
- pi: pick the right model
- pi: gpiozero basics
- pi: BME280
- pi: I2C permissions
- pi: Docker
- pi: Home Assistant

## Pico
- pico: install UF2 firmware
- pico: MicroPython vs CircuitPython vs C
- pico: BME280
- pico: stepper with MicroPython
- pico: 16x2 LCD with MicroPython
- pico: MQTT publish
- pico: uasyncio
`;

function makeTemplate({ title, slug, platform, track, difficulty, time, tags, bookIds }) {
  const today = new Date().toISOString().slice(0, 10);
  const tagList = tags.map((t) => `"${t}"`).join(', ');
  const bookList = bookIds.length > 0 ? bookIds.map((b) => `"${b}"`).join(', ') : '[]';

  // Accept both "30" and "30 min" as input. Always emit "30 min".
  const timeStr = /\d+\s*min/.test(time) ? time.match(/\d+\s*min/)[0] : `${time} min`;

  // Default languages based on platform.
  const LANG_BY_PLATFORM = {
    esp32: ['esp32', 'arduino'],
    arduino: ['arduino', 'esp32'],
    'raspberry-pi': ['python'],
    pico: ['micropython'],
    general: ['generic'],
  };
  const languages = LANG_BY_PLATFORM[platform] || ['esp32'];

  return `---
title: "${title}"
description: "FILL IN 40-220 chars. One sentence about what the reader will build, plus the keyword that brings search traffic."
pubDate: ${today}
platform: ${platform}
track: ${track}
languages: [${languages.join(', ')}]
difficulty: ${difficulty}
time: "${timeStr}"
tags: [${tagList}]
bookIds: [${bookList}]
---

The opening paragraph. Concrete, scene-setting, not a thesis. One paragraph.

The part where I name the trap. (e.g. "I tried this three times and...")

## What you need

- A bulleted parts list with model numbers.
- Why each part is the right pick over the alternatives.

## Wiring

| Pin | Connect to |
|-----|-------------|
| ... | ... |

> Safety or footgun notes go in blockquotes. Use sparingly.

## Install

Any library installs go here with Library >> Manage Libraries >> install.

## The code

\`\`\`cpp
// Always include the actual code, never "see the library docs".
\`\`\`

## What you learned

- One-paragraph summary.
- The pattern in 1 sentence.

## When something breaks

- Issue 1 and the fix.
- Issue 2 and the fix.
- Issue 3 and the fix.

## What to build next

- The natural next project.
- A book that bundles this.

---

(VOICE CHECK BEFORE PUBLISH)
- [ ] No em-dashes anywhere
- [ ] No AI-slop phrases (robust, seamless, leverage, etc.)
- [ ] At least one \`(e.g. ...)\` parenthetical
- [ ] \`>>\` step paths where procedural
- [ ] At least 600 words (the body, not the frontmatter)
- [ ] \`npm run audit\` passes for this file
`;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === '--list') {
    console.log(CHECKLIST);
    process.exit(0);
  }
  if (args.length < 4) {
    console.log('Usage: npm run new-tutorial -- <platform> <slug> "<title>" <track> [difficulty] [time] [tags...] [--book <bookId>]');
    console.log('  platform:  esp32 | arduino | raspberry-pi | pico | general');
    console.log('  slug:      lowercase-hyphenated, e.g. esp32-bme280');
    console.log('  title:     in quotes');
    console.log('  track:     foundations | sensors | outputs | connectivity | power | projects | tools');
    console.log('  difficulty (default: beginner), time (default: 30)');
    console.log('  --book <bookId>:   repeatable, links to book');
    process.exit(1);
  }

  const platform = args[0];
  if (!PLATFORMS.includes(platform)) {
    console.error(`Bad platform: ${platform}. Allowed: ${PLATFORMS.join(', ')}`);
    process.exit(1);
  }
  const slug = args[1];
  const title = args[2];
  const track = args[3];
  if (!TRACKS.includes(track)) {
    console.error(`Bad track: ${track}. Allowed: ${TRACKS.join(', ')}`);
    process.exit(1);
  }

  // Parse remaining args: flags (--book, --diff, --time) + positional tags.
  let difficulty = 'beginner';
  let time = '30';
  const tags = [platform];
  const bookIds = [];
  for (let i = 4; i < args.length; i++) {
    const a = args[i];
    if (a === '--book' && args[i + 1]) {
      bookIds.push(args[i + 1]);
      i++;
    } else if (a === '--diff' && args[i + 1]) {
      difficulty = args[i + 1];
      i++;
    } else if (a === '--time' && args[i + 1]) {
      time = args[i + 1];
      i++;
    } else if (!a.startsWith('--')) {
      tags.push(a);
    }
  }

  if (!DIFFICULTIES.includes(difficulty)) {
    console.error(`Bad difficulty: ${difficulty}. Allowed: ${DIFFICULTIES.join(', ')}`);
    process.exit(1);
  }

  const out = path.join(TUT_DIR, `${slug}.md`);
  if (fs.existsSync(out)) {
    console.error(`File already exists: ${out}`);
    process.exit(1);
  }

  const tmpl = makeTemplate({ title, slug, platform, track, difficulty, time, tags, bookIds });
  fs.writeFileSync(out, tmpl, 'utf8');
  console.log(`Created ${out}`);
  console.log(`  Next: open it, fill in description and content, then npm run audit to check voice.`);
}

main();
