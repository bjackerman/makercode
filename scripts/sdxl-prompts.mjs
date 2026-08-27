#!/usr/bin/env node
// scripts/sdxl-prompts.mjs
//
// Generate a bulk JSON of SDXL image prompts for the site.
// Run:  node scripts/sdxl-prompts.mjs
// Output:  D:/hermes/orchestrator/sdxl-prompts.json
//
// Categories:
//   - book-covers (4)
//   - chapter-illustrations (every chapter in every book)
//   - course-thumbnails (2)
//   - site-hero (1)
//   - social-cards (5)
//   - favicon-set (3)
//
// Each prompt is SDXL-ready: 30-80 words, no text/numbers in image,
// photorealistic or technical illustration style.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT = path.join(__dirname, '..', 'src/content');
const TUTORIALS = path.join(CONTENT, 'tutorials');
const BOOKS = path.join(CONTENT, 'books');
const COURSES = path.join(CONTENT, 'courses');
const OUT = 'D:/hermes/orchestrator/sdxl-prompts.json';

// ---------- helpers ----------
function splitLines(s) {
  return s.split(/\r?\n/);
}

function stripCR(s) {
  return s.endsWith('\r') ? s.slice(0, -1) : s;
}

function parseFrontmatter(raw) {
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

const sdStyle = 'photorealistic, technical product photography, studio lighting, shallow depth of field, dark wood workbench, no text, no watermarks, no numbers, no letters, no labels';
const illustrationStyle = 'clean technical illustration, isometric perspective, flat colors, dark background, vector style, no text, no watermarks, no numbers, no letters';

const prompts = [];
let id = 1;

// ---------- book covers ----------
const bookDefs = [
  { slug: 'iot-with-esp32', title: 'IoT with ESP32', subtitle: 'Wi-Fi, sensors, OTA, MQTT, and the rest', color: 'amber-cyan', mood: 'tech hardware at night', hero: 'ESP32 dev board with Wi-Fi antenna and status LED glowing cyan, antenna tip in soft focus' },
  { slug: 'arduino-robotics', title: 'Arduino Robotics', subtitle: 'Servos, steppers, sensors, and drive trains', color: 'orange-red', mood: 'workshop robotics', hero: 'Arduino Uno mounted on a small robotic chassis with two gearmotors and a caster wheel, USB cable trailing' },
  { slug: 'home-automation-with-pi', title: 'Home Automation with Raspberry Pi', subtitle: 'MQTT, Home Assistant, and the smart home', color: 'green-teal', mood: 'cozy smart home interior', hero: 'Raspberry Pi 4 with green status LED, sitting on a shelf next to a small smart relay module and a temperature sensor' },
  { slug: 'pico-micropython', title: 'Pico and MicroPython', subtitle: 'The little board that could', color: 'purple-magenta', mood: 'minimalist maker', hero: 'Raspberry Pi Pico on a small solderless breadboard with rainbow jumper wires and a USB cable, micro-USB connector visible' },
];

for (const b of bookDefs) {
  prompts.push({
    id: `book-cover-${b.slug}`,
    subject: `Book cover for "${b.title}"`,
    style: 'book cover, dramatic studio lighting, single hero object, dark moody background',
    aspect_ratio: '576x1024',
    prompt: `Book cover photography of ${b.hero}. Lit from above with dramatic rim lighting, sitting on a dark walnut workbench. Background is dark with subtle bokeh of workshop tools. Color accent of ${b.color}. Mood: ${b.mood}. No text on image. No watermark. Centered composition.`,
    negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped, multiple objects, hands, people, cluttered',
    use_case: 'front cover of printed book and ebook',
  });
}

// ---------- chapter illustrations ----------
// For each book, scan tutorials with matching bookIds, generate a prompt per chapter.
const tutorialFiles = fs.readdirSync(TUTORIALS).filter((f) => f.endsWith('.md'));
const tutorials = [];
for (const f of tutorialFiles) {
  const { fm } = parseFrontmatter(fs.readFileSync(path.join(TUTORIALS, f), 'utf8'));
  if (!fm) continue;
  tutorials.push({ file: f, ...fm });
}

const bookSlugs = bookDefs.map((b) => b.slug);

for (const bookSlug of bookSlugs) {
  const chapters = tutorials.filter((t) => {
    const ids = t.bookIds || [];
    return Array.isArray(ids) ? ids.includes(bookSlug) : ids === bookSlug;
  });

  for (const ch of chapters) {
    const platform = ch.platform || 'general';
    const isDraft = ch.draft === true || ch.status === 'draft';
    if (isDraft) continue; // skip drafts

    // Visual metaphor based on platform + title keywords
    const title = ch.title || ch.file;
    let visual;
    if (/wifi|wi-fi|web ?server|http|mqtt|dashboard/i.test(title)) {
      visual = 'small dev board radiating curved Wi-Fi signal waves, glowing dot in center, dark background';
    } else if (/sensor|temperature|humidity|pressure|gas|air/i.test(title)) {
      visual = 'sensor module with visible PCB traces and component labels off, glowing LED on the sensor, dark background';
    } else if (/motor|servo|stepper|robot|wheel/i.test(title)) {
      visual = 'a small DC gearmotor with shaft visible, mounted on a wooden chassis, dark background';
    } else if (/oled|lcd|display|screen|tft/i.test(title)) {
      visual = 'small OLED or LCD display showing abstract data, glowing pixels, dark background';
    } else if (/led|rgb|neopixel|strip|ws2812/i.test(title)) {
      visual = 'strip of addressable RGB LEDs glowing in a gradient, slight motion blur, dark background';
    } else if (/battery|lipo|power|solar|charge/i.test(title)) {
      visual = 'lithium battery pack with BMS board visible, wire leads, voltage meter showing a number we do not render, dark background';
    } else if (/bluetooth|ble|esp-now|mesh|thread|matter/i.test(title)) {
      visual = 'two small boards with curved radio waves between them, glowing connection arc, dark background';
    } else if (/lora|meshtastic|rf|radio/i.test(title)) {
      visual = 'small LoRa module with antenna, radiating long radio waves, distant silhouette of another node, dark background';
    } else if (/oscilloscope|logic ?analyzer|debug|jtag/i.test(title)) {
      visual = 'a small oscilloscope screen showing a clean sine wave, probe attached, dark background';
    } else if (/gpio|pwm|uart|i2c|spi|interrupt|watchdog|eeprom|encoder|ultrasonic/i.test(title)) {
      visual = 'solderless breadboard with jumper wires and a microcontroller, top-down view, dark background';
    } else if (/camera|hstx|display|dvi/i.test(title)) {
      visual = 'small camera module or HSTX connector with a tiny display showing a wireframe pattern, dark background';
    } else if (/docker|wireguard|home ?assistant|gpio|headless/i.test(title)) {
      visual = 'Raspberry Pi 4 or 5 with a small case, ethernet cable plugged in, status LED green, dark background';
    } else if (/pico|rp2350|rp2040|micropython/i.test(title) || platform === 'pico') {
      visual = 'Raspberry Pi Pico board on a breadboard with colorful jumper wires, USB cable, dark background';
    } else if (/esp32/i.test(title) || platform === 'esp32') {
      visual = 'ESP32 dev board with antenna, USB-C cable, status LED, dark background';
    } else if (/arduino/i.test(title) || platform === 'arduino') {
      visual = 'Arduino Uno on a small project, USB cable, status LEDs, dark background';
    } else {
      visual = 'a generic microcontroller development board with USB cable and status LEDs, dark background';
    }

    prompts.push({
      id: `chapter-illus-${bookSlug}-${ch.file.replace('.md', '')}`,
      subject: `Chapter illustration for "${title}"`,
      style: illustrationStyle,
      aspect_ratio: '1024x576', // 16:9
      prompt: `Editorial illustration of ${visual}. Soft accent lighting from above, clean composition with negative space. Color palette: muted teal, amber, and slate gray on near-black background. No text. No numbers. No letters. No watermark. No labels on the components.`,
      negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped, hands, people, faces, cluttered',
      use_case: 'chapter opening illustration in PDF book and web book page',
    });
  }
}

// ---------- course thumbnails ----------
const courseFiles = fs.readdirSync(COURSES).filter((f) => f.endsWith('.md'));
for (const f of courseFiles) {
  const { fm } = parseFrontmatter(fs.readFileSync(path.join(COURSES, f), 'utf8'));
  if (!fm) continue;
  const isDraft = fm.status === 'draft';
  if (isDraft) continue;

  prompts.push({
    id: `course-thumb-${f.replace('.md', '')}`,
    subject: `Course thumbnail for "${fm.title || f}"`,
    style: 'clean modern course thumbnail, gradient background, single hero object, bright but professional',
    aspect_ratio: '1024x576', // 16:9 video thumbnail
    prompt: `Modern course thumbnail for a video series. Hero object is a microcontroller dev board with Wi-Fi antenna and status LEDs glowing. Background is a smooth gradient from deep navy to electric blue. Soft studio lighting. No text. No letters. No numbers. No watermark.`,
    negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped, hands, people, faces',
    use_case: 'video platform thumbnail (Mux, Vimeo, YouTube)',
  });
}

// ---------- site hero ----------
prompts.push({
  id: 'site-hero-home',
  subject: 'ctrlaltbrian.com homepage hero image',
  style: 'wide hero photograph, dramatic lighting, workbench scene',
  aspect_ratio: '1024x576', // 16:9
  prompt: `Wide hero photograph of a maker workbench at golden hour. Three projects in soft focus: a Raspberry Pi with status LEDs, an ESP32 dev board with antenna, an Arduino with a small motor. Soldering iron in the background, tools organized. Cinematic depth of field. Warm color grading. No text. No letters. No numbers. No watermark. No people.`,
  negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped, hands, people, faces, cluttered',
  use_case: 'homepage hero image (replaces current CSS gradient)',
});

// ---------- social cards (Open Graph 1200x630, Twitter card, LinkedIn, HN, generic) ----------
const socialDefs = [
  { id: 'og-default', mood: 'hero workbench photo', ratio: '1024x512' },
  { id: 'og-esp32', mood: 'ESP32 board close-up with Wi-Fi waves', ratio: '1024x512' },
  { id: 'og-pi', mood: 'Raspberry Pi with Home Assistant and sensors, smart home scene', ratio: '1024x512' },
  { id: 'og-pico', mood: 'Raspberry Pi Pico on breadboard with USB cable', ratio: '1024x512' },
  { id: 'og-arduino', mood: 'Arduino with motor and wheels, robotics project', ratio: '1024x512' },
];
for (const s of socialDefs) {
  prompts.push({
    id: `social-card-${s.id}`,
    subject: `Social card: ${s.mood}`,
    style: 'wide social card, dramatic product photography, dark background',
    aspect_ratio: s.ratio,
    prompt: `Wide social card photograph. ${s.mood}. Cinematic lighting, dark gradient background, single hero object, shallow depth of field. No text. No letters. No numbers. No watermark. No people. Centered composition.`,
    negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped, hands, people, faces',
    use_case: 'Open Graph image for blog posts and book pages (1200x630 scaled)',
  });
}

// ---------- favicon set ----------
prompts.push({
  id: 'favicon-square-soldering',
  subject: 'favicon concept: soldering iron tip',
  style: 'square favicon, centered object, gradient background',
  aspect_ratio: '1024x1024',
  prompt: `Square favicon at 1024x1024. A single soldering iron tip pointing up from the bottom center, glowing orange at the tip. Dark blue gradient background. Minimal. No text. No letters. No numbers. No watermark. Centered.`,
  negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped',
  use_case: 'favicon.ico replacement',
});
prompts.push({
  id: 'favicon-square-chip',
  subject: 'favicon concept: microcontroller chip',
  style: 'square favicon, centered object, gradient background',
  aspect_ratio: '1024x1024',
  prompt: `Square favicon at 1024x1024. A single microcontroller chip (DIP package with visible pins) centered, slightly angled. Copper trace pattern visible on the chip surface. Dark blue gradient background. Minimal. No text. No letters. No numbers. No watermark.`,
  negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped',
  use_case: 'alternate favicon concept',
});
prompts.push({
  id: 'favicon-square-oscilloscope',
  subject: 'favicon concept: oscilloscope waveform',
  style: 'square favicon, abstract waveform, gradient background',
  aspect_ratio: '1024x1024',
  prompt: `Square favicon at 1024x1024. A glowing green sine wave on a dark teal CRT-style grid background. Minimal. No text. No letters. No numbers. No watermark. Centered.`,
  negative_prompt: 'text, letters, numbers, watermark, signature, blurry, low quality, cropped',
  use_case: 'alternate favicon concept',
});

// ---------- write ----------
const output = {
  generated_at: new Date().toISOString(),
  model_target: 'SDXL 1.0 (or SDXL Turbo for faster iteration)',
  total_prompts: prompts.length,
  by_category: {
    book_covers: prompts.filter((p) => p.id.startsWith('book-cover-')).length,
    chapter_illustrations: prompts.filter((p) => p.id.startsWith('chapter-illus-')).length,
    course_thumbnails: prompts.filter((p) => p.id.startsWith('course-thumb-')).length,
    site_hero: prompts.filter((p) => p.id.startsWith('site-hero-')).length,
    social_cards: prompts.filter((p) => p.id.startsWith('social-card-')).length,
    favicon_set: prompts.filter((p) => p.id.startsWith('favicon-square-')).length,
  },
  prompts,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(output, null, 2));

console.log(`Generated ${prompts.length} SDXL prompts`);
console.log(`Output: ${OUT}`);
console.log(`By category:`);
for (const [k, v] of Object.entries(output.by_category)) {
  console.log(`  ${k}: ${v}`);
}