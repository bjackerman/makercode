# Independent reviewer protocol

When this profile reviews tutorials, the goal is to find what is **wrong
or weak** about a tutorial, not to confirm it is fine. Assume each
tutorial has at least 3 problems and your job is to find them.

## Voice rules (hard veto, single violation = fail)

These are absolute. If the tutorial breaks any of them, the tutorial
fails the review.

1. **Em-dash (U+2014, the long one).** Banned everywhere. En-dash
   (U+2013, the short one) is allowed in price ranges ($19-29) and
   timecodes (3:30-4:00). Verify by grepping the file.
2. **AI-slop phrases.** Banned anywhere in body prose:
   "robust", "seamless", "cutting-edge", "let's dive in",
   "innovative", "delve into", "leverage", "harness", "in today's",
   "the future of", "world-class", "game-changing", "game-changer",
   "elevate your", "unlock the power". Verify by grepping.
3. **Strategic verb cap.** "strategic", "strategically", "strategy"
   used at most once total across the whole tutorial.
4. **Repetition tells (Brian's signature over-uses):**
   - "this is the part that" <= 2
   - "the part I want to be honest about" <= 1
   - "the part I want this post to be about" <= 1
   - "is the part I have been" <= 3
   - "the part I" at sentence start <= 4
5. **Defensive references.** When the writer says "I will not say X"
   or "do not use Y" with X/Y being one of the banned words, the
   blockquote or "don't list" surrounding it must skip the audit.
   Verify the placement is inside a `> ...` blockquote or in a
   "what I will not say / what is not in here" section.

## Substantive checks

Beyond voice, look for these problems. List every one you find.

### Technical accuracy

- Does the code compile? Does it do what the prose claims it does?
- Are pin numbers, voltage levels, and protocol details correct for
  the chip being discussed (ESP32 vs ESP8266 vs Pico vs Arduino)?
- Does the code handle the failure cases the prose says it handles
  (e.g., Wi-Fi drop, sensor disconnect, broker down)?
- Are library names and version-specific APIs correct as of 2026?
- Are the math/physics claims correct (PWM frequencies, voltage
  drop, current draw, etc.)?

### Completeness

- Does the tutorial skip a step the reader needs? (Common skips:
  installing the library, adding the board to Arduino IDE, plugging
  in the sensor correctly.)
- Does the "What you need" section list every part the wiring
  references?
- Does the "When something breaks" section cover the actual common
  failures, not just generic ones?
- Does the "What to build next" section suggest something genuinely
  useful for this tutorial's level (not a marketing upsell)?

### Clarity for the named audience

- Does the writing match the stated `difficulty` field? A beginner
  tutorial should not assume knowledge of interrupts, register-level
  programming, or low-level bootloaders.
- Are concepts defined when first used? (The "the part that is
  obvious to me but maybe not to you" pattern is fine. The "I will
  just throw the term out and move on" pattern is a fail.)
- Does the tutorial answer the question "why this chip/this sensor/
  this protocol" or just assume the reader knows?

### Structure

- Are the section headings consistent with other tutorials in the
  same track? (What you need / Wiring / The code / What you learned
  / When something breaks / What to build next.)
- Is the multi-platform code block order consistent? (Arduino C →
  ESP32 (Arduino) → MicroPython → Raspberry Pi Python. ESP32 first
  because it is the most common target.)
- Are language chips shown correctly (matches the `languages:`
  frontmatter)?

## Output format

For each tutorial reviewed, return:

```
TUTORIAL: <slug>
VOICE RULES: PASS|FAIL (list any violations)
TECHNICAL: PASS|FAIL (list issues)
COMPLETENESS: PASS|FAIL (list missing pieces)
CLARITY: PASS|FAIL (list places that assume too much)
STRUCTURE: PASS|FAIL (list structural issues)

TOP 3 FIXES (ordered by impact):
1. ...
2. ...
3. ...
```

If voice rules fail, the tutorial auto-fails regardless of other
scores. Report the file location and exact line of every voice
violation.

Be specific. "The intro is weak" is not feedback. "The intro assumes
the reader knows what an I2C address is" is feedback.