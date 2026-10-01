import { defineCollection, z } from 'astro:content';

// Tracks are the natural unit of bundling. A book is a collection of
// tutorials from one or two tracks on one platform. The current 6 tracks
// per platform map to 24 candidate book spines (see .hermes/plans/2026-08-26
// for the full mapping).
export const TRACKS = [
  'foundations',
  'sensors',
  'outputs',
  'connectivity',
  'power',
  'projects',
  'tools',
] as const;

const tutorials = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().max(90),
    description: z.string().min(40).max(220),
    pubDate: z.coerce.date(),
    updated: z.coerce.date().optional(),
    platform: z.enum(['esp32', 'arduino', 'raspberry-pi', 'pico', 'general']),
    track: z.enum(TRACKS),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
    time: z.string().regex(/^\d+\s*min$/, 'time must look like "30 min"'),
    tags: z.array(z.string()).min(1).max(8),
    parts: z.number().int().positive().default(1),
    series: z.string().optional(),         // slug of a multi-part series
    seriesOrder: z.number().int().optional(),
    bookIds: z.array(z.string()).default([]), // book slugs this is a chapter of
    courseIds: z.array(z.string()).default([]), // course slugs this is part of
    // Code languages shipped. A sensor tutorial may ship Arduino + ESP32
    // (both are C/C++) + MicroPython. Each language needs a fenced code
    // block with a label (```cpp, ```arduino, ```micropython, etc.) so the
    // PlatformTabs component can render them as tabs.
    languages: z.array(z.enum([
      'arduino',      // Arduino C/C++ (Uno, Nano, Mega)
      'esp32',        // ESP32 Arduino C/C++
      'micropython',  // MicroPython on ESP32 or Pico
      'circuitpython',// CircuitPython on boards that support it
      'python',       // Raspberry Pi Python (RPi.GPIO or gpiozero)
      'platformio',   // PlatformIO C++ (works for any C/C++ board)
      'generic',      // No code, only wiring / concepts
    ])).min(1),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
    status: z.enum(['draft', 'reviewed', 'published']).default('published'),
  }),
});

const books = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    summary: z.string().optional(),
    price: z.string(),
    cover: z.string(),
    // Either explicit chapter IDs, OR auto-discover by {platform, track}.
    // If `tracks` is present, chapters are pulled dynamically from tutorials
    // matching platform + track, sorted by seriesOrder then pubDate. This
    // means adding a new tutorial to a track automatically grows the book.
    chapters: z.array(z.string()).default([]),
    tracks: z.array(z.object({
      platform: z.enum(['esp32', 'arduino', 'raspberry-pi', 'pico', 'general']),
      track: z.enum(TRACKS),
    })).default([]),
    buyUrl: z.string(),
    pubDate: z.coerce.date(),
    status: z.enum(['stub', 'wip', 'ready', 'published']).default('stub'),
  }),
});

const courses = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    price: z.string(),
    lessons: z.number().int().positive(),
    hours: z.number().positive(),
    buyUrl: z.string(),
    pubDate: z.coerce.date(),
    status: z.enum(['stub', 'wip', 'ready', 'published']).default('stub'),
  }),
});


// Components wiki: one page per board, sensor, display, driver, or module.
// Prose in Brian's voice; specs + pinout as structured data; amazonSearch (Associates
// search URL with Brian's tag) is THE affiliate link for the page.
const components = defineCollection({
  type: 'content',
  schema: z.object({
    name: z.string().max(60),
    category: z.enum(['board', 'sensor', 'display', 'driver', 'module', 'tool']),
    tagline: z.string().max(120),
    interfaces: z.array(z.enum(['i2c', 'spi', 'uart', 'gpio', 'analog', '1-wire', 'usb', 'wifi', 'bluetooth', 'pwm'])).min(1),
    voltage: z.string(),                       // e.g. "3.3V" or "3.3-5V"
    priceUSD: z.number(),                      // typical street price
    amazonSearch: z.string().optional(),       // Associates search URL (has the tag)
    specs: z.array(z.object({ k: z.string(), v: z.string() })).min(1),
    pinout: z.array(z.object({ pin: z.string(), name: z.string(), note: z.string() })).default([]),
    platforms: z.array(z.enum(['esp32', 'arduino', 'raspberry-pi', 'pico'])).default([]),
    order: z.number().int().default(100),
  }),
});

export const collections = { tutorials, books, courses, components };
