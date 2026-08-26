# ctrlaltbrian-astro

Tutorials site for ESP32, Arduino, Raspberry Pi, and Pico. Currently 30 tutorials, 4 books (auto-discovering chapters by track), 2 courses, 100 built pages.

## Stack

Astro 5 + content collections + Zod schemas. Static output. No runtime JavaScript shipped to visitors.

## Develop

```bash
npm install      # one time
npm run dev      # dev server on http://localhost:4321/
```

If `npm run dev` hangs on Windows (the "Syncing content" hang), use `npm run build && npx astro preview` instead. The build output serves identically.

## Build

```bash
npm run build    # runs audit + Astro build, outputs to dist/
npx astro preview --port 4323 --host 127.0.0.1   # preview the built output
```

`dist/` is deployable as-is to Netlify, Cloudflare Pages, GitHub Pages, or any static host.

## Add a tutorial

Use the scaffolder:

```bash
npm run new-tutorial -- esp32 bme280 "ESP32: read a BME280" sensors --book iot-with-esp32
# platform  esp32 | arduino | raspberry-pi | pico | general
# slug      lowercase-hyphenated
# title     in quotes
# track     foundations | sensors | outputs | connectivity | power | projects | tools
# --book    repeatable, links the tutorial to a book
```

Then fill in the scaffolded `src/content/tutorials/<slug>.md`. Required frontmatter fields:

```yaml
title: "ESP32: read a BME280 temperature, humidity, and pressure sensor"
description: "FILL IN 40-220 chars. The lede + meta description + homepage card."
pubDate: 2026-08-26
platform: esp32
track: sensors
difficulty: beginner
time: "20 min"
tags: ["esp32", "bme280", "i2c"]
bookIds: ["iot-with-esp32"]
```

The standard section structure is in `WRITING-STYLE.md`.

## Voice audit (runs automatically on every build)

Brian's voice profile bans em-dashes and AI-slop phrases. `npm run build` runs the audit before Astro builds. Build fails on any violation.

```bash
npm run audit         # check voice across all tutorials, books, courses
npm run audit:fix     # auto-fix common em-dash and AI-slop issues (dry-run by default)
npm run audit:fix -- --apply   # actually write the fixes
```

The audit script enforces:

- Zero em-dashes anywhere
- Zero AI-slop phrases (robust, seamless, leverage, delve into, etc.) in body prose
- Repetition caps per tutorial (this is the part that... <= 2, the part I <= 4, etc.)
- Title <= 90 chars, description 40-220 chars

See `scripts/audit.mjs` for the full rule list and `WRITING-STYLE.md` for the soft rules the audit does not catch.

## Bundle into a book

Books auto-discover their chapters. To add a tutorial to a book, set the `bookIds` frontmatter field. To define a new book, create `src/content/books/<slug>.md` with a `tracks` array:

```yaml
tracks:
  - platform: esp32
    track: foundations
  - platform: esp32
    track: sensors
```

The books page (`/books`) shows chapter count and disables the buy button until 5+ chapters exist.

## Writing queue

The `/queue` page shows real progress: tutorials per platform, fill level per track, and book status. It's the public progress meter. Use it as the source of truth for "what to write next."

The long-form plan is at `~/.hermes/plans/2026-08-26_120000-ctrlaltbrian-tutorials-site.md`.

## Deploy

Drop `dist/` onto:

- **Netlify:** https://app.netlify.com/drop
- **Cloudflare Pages:** connect repo, build `npm run build`, output `dist/`
- **Hostinger static:** upload `dist/` to `public_html/` via hPanel

## Related projects

- `D:/hermes/ctrlaltbrian-site/` — personal narrative blog (plain static HTML, voice-of-brian style)
- `D:/hermes/ctrlaltbrian-static/` — older static blog, predecessor
- `D:/hermes/blog-factory/` — staged content pipeline that drafts posts in Brian's voice
- Voice skill: `C:/Users/bjack/AppData/Local/hermes/skills/productivity/voice-of-brian/SKILL.md` (source of truth on voice)
