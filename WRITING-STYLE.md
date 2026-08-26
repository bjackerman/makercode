# ctrlaltbrian tutorials: writing-style guide

This is the long-form version of the rules. The audit script (`npm run audit`) enforces the hard rules. This document is everything else.

The voice skill (`C:/Users/bjack/AppData/Local/hermes/skills/productivity/voice-of-brian/SKILL.md`) is the source of truth on voice. This document is about structure and process.

---

## 1. Tutorial structure (every tutorial follows this)

```
---
title: "..."
description: "..."
pubDate: YYYY-MM-DD
platform: esp32 | arduino | raspberry-pi | pico | general
track: foundations | sensors | outputs | connectivity | power | projects | tools
difficulty: beginner | intermediate | advanced
time: "30 min"
tags: ["platform", "topic", "other"]
bookIds: ["book-slug-1", "book-slug-2"]
---

Opening paragraph (3-5 sentences, concrete scene, the trap or the win)
-> section: ## What you need
-> section: ## Wiring (or ## Install or ## Setup, depending on project)
-> section: ## The code
-> section: ## What you learned (1 short paragraph)
-> section: ## When something breaks (3-5 bullets)
-> section: ## What to build next (1-3 sentences + book/course hook)
```

Required:
- Title 20-90 chars. Includes platform name (e.g. "ESP32: read a DHT22 ...").
- Description 40-220 chars. Has the main keyword for search.
- At least one `(e.g. ...)` parenthetical somewhere.
- At least 600 words of body prose (not counting frontmatter or code).
- No em-dashes. Run `npm run audit` to confirm.

Optional but recommended for procedural content:
- A bulleted "What you need" with model numbers.
- A wiring table.
- Code that compiles and runs.
- A "When something breaks" section with the 3 most common failure modes.

---

## 2. The 6-part voice recipe

Every tutorial follows Brian's 6-part recipe, but at the tutorial scale (not the book scale):

1. **Friendly context** -- opening paragraph names a real scene or a real frustration.
2. **Plain-English diagnosis** -- "the main issue is..."
3. **Concrete example** -- parenthetical `(e.g. ...)` showing what to do.
4. **Actionable steps** -- "try this first: ..." with `>>` step paths where procedural.
5. **Fallback plan** -- "if that does not work, we can either..."
6. **Supportive but bounded close** -- "send me the steps you tried..."

In a tutorial, the supportive close is the "What to build next" section, not a literal sign-off. Tutorials do not sign with `--Brian`. Books do (once, at the end).

---

## 3. The voice hard rules (enforced by `npm run audit`)

These are non-negotiable. The audit script flags any violation as a build failure.

- **No em-dashes (`—`)** anywhere. Replace with `:`, `,`, `.`, or parens.
- **No AI-slop phrases** in body prose. Full list in `scripts/audit.mjs`. Common ones: "robust", "seamless", "leverage", "delve into", "elevate your", "the future of".
- **Repetition caps** per tutorial:
  - "this is the part that..." <= 2 per post.
  - "the part I want to be honest about" <= 1 per post.
  - "the part I want this post to be about" <= 1 per post total (prefer 0 in body).
  - "the part I" at the start of any sentence <= 4 per post.
  - "strategic" <= 1 per post.

The audit also checks: title length, description length, and that the file is actually on disk where the schema expects it.

---

## 4. When to write a tutorial vs. update an existing one

Write a new tutorial when:
- The sensor / topic is new to the catalog (e.g. first BME280 tutorial).
- The platform is new (e.g. first ESP32-C6 tutorial).
- The user need is different from an existing one (e.g. "BME280 over SPI" when there is already "BME280 over I2C").

Update an existing tutorial when:
- A library version changed and the API changed.
- You found a better way to explain a step.
- A common question in the comments reveals the tutorial was unclear.

A tutorial that has been updated should set the `updated` frontmatter field to the update date. The build shows both dates.

---

## 5. How to bundle into a book

A book is a paid product. It is the same tutorials, reorganized into a single path, with framing that ties them together.

A book has:
- A `tracks` array in frontmatter that says "pull chapters from these (platform, track) pairs."
- A status: `stub` (skeleton only), `wip` (some chapters live), `ready` (5+ chapters live, ready to ship), `published` (live on Gumroad/Lemon Squeezy).
- A `buyUrl` that is `#buy` placeholder until published.

Books auto-discover chapters from the `tracks` array. As you write more tutorials in the matching tracks, they show up as new chapters automatically. You do not need to update book frontmatter.

A book is shippable when:
- Status is `wip` or `ready`.
- It has at least 5 anchor chapters.
- All chapters pass `npm run audit`.
- The book landing page can be reviewed by clicking through every chapter and verifying the path reads end to end.

Until then, the books page shows a "Not ready yet (3 of 5+ chapters)" disabled button. This is on purpose: the books page is a public progress meter.

---

## 6. How to scaffold a new tutorial

```
npm run new-tutorial -- esp32 bme280 "ESP32: read a BME280" sensors --book iot-with-esp32
```

Creates `src/content/tutorials/esp32-bme280.md` with the right frontmatter and the section scaffold. Open the file, fill in the description and content, then `npm run audit` to check voice.

For the priority list of which tutorials to write next, run:

```
npm run new-tutorial -- --list
```

That prints the cluster checklist. Match it against the plan file at `~/.hermes/plans/2026-08-26_120000-ctrlaltbrian-tutorials-site.md` for the long view.

---

## 7. The build pipeline

```
npm run dev        # local development with HMR
npm run audit      # voice audit, fails on any violation
npm run build      # runs audit + Astro build
npm run audit:fix  # auto-fix common voice issues (em-dashes, AI-slop)
npm run preview    # serve the built output
```

`npm run build` runs audit before Astro. If audit fails, build fails. This is the gate that keeps the voice honest over 200+ tutorials.

When the audit fails, fix the flagged file. If you disagree with a flag, update `scripts/audit.mjs` and document why in this file.

---

## 8. Review cadence

After every 10 tutorials, do a review pass:

1. Run `npm run audit`. Fix everything it flags.
2. Read 5 random tutorials out loud. If any read as "cardboard cutout wearing a 'Helpful Technologist' name tag," rewrite them.
3. Check the books page. The "Not ready yet" buttons should be moving toward "Buy the book."
4. Update the plan file with what shipped and what is still TODO.

The audit pass is mechanical. The read-out-loud pass is the only one that catches the deeper drift.

---

## 9. When in doubt

- The voice skill is the source of truth on voice: `C:/Users/bjack/AppData/Local/hermes/skills/productivity/voice-of-brian/SKILL.md`.
- The plan is the source of truth on what to write next: `~/.hermes/plans/2026-08-26_120000-ctrlaltbrian-tutorials-site.md`.
- The audit script is the source of truth on what passes: `scripts/audit.mjs`.
- When something fails, fix the script or the file. Do not skip the gate.

The site is for people who want to finish a project on a Saturday afternoon. Every tutorial should respect their time.
