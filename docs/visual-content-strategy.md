# Visual Content Strategy - Research Results (2026-09-23)

Full research by subagent (primary sources cited inline). Decision at bottom.

## Alternatives compared

| Approach | Automation | Cost | Licensing | Verdict for 211-tutorial site |
|---|---|---|---|---|
| **In-house netlist->SVG** (built) | FULL - runs on all 211, diffable, re-renderable | $0 | Fully owned, no attribution | **PRIMARY. Only thing that scales.** |
| Fritzing | Export-only CLI; generation = manual GUI per sketch | ~EUR 8 or build from source | Images CC BY-SA + attribution; "no part graphics in other software" clause | Hand-made fallback only, top tutorials |
| Cirkit Designer | NONE (web IDE, no API) | $0-20/mo | Proprietary, no export license published | Out |
| Wokwi | YES: wokwi-cli headless screenshots from diagram.json; experimental iframe embed | Free tier; EUR 20/seat/mo for commercial CI | Proprietary hosted; CLI MIT | **Complement** for ESP32/Arduino/Pico + live sim embeds |
| Circuit Diagram CLI | YES: headless .cddx -> SVG/PNG | Free, GPLv2/3 | Images yours | Option for schematic views |
| DIYLC / Scheme-it | No headless route | Free | - | Out |
| Schemdraw / SKiDL / netlistsvg | FULL (Python libs, MIT) | $0 | Unencumbered | **Prior art for schematic views** |
| Mermaid.js | Full | $0 | MIT | No pin semantics - out |
| AI diffusion images | Trivial but output unusable | ~$0.01-0.08/img | Unsettled | **Disqualified**: hallucinated pin labels on a trust-based site |
| LLM -> netlist -> renderer | YES | negligible | Owned | Authoring accelerator only (deterministic renderer draws) |
| Stock photos | API-driven | Free (Unsplash/Pexels) | Commercial OK, no indemnity | Decorative/hero only; mismatched wiring photos actively hurt trust |

## What top maker sites do (verified on live pages)

- **randomnerdtutorials.com**: real photos of parts + schematic-style wiring diagram + IDE screenshots, high image density. No Fritzing breadboard views on checked tutorial.
- **DroneBot Workshop**: real workshop photos + reference-grade schematics (posts corrections when a diagram has errors) + embedded video + code ZIPs.
- **Adafruit Learn**: Fritzing breadboard views at scale (hundreds of guides) + product photos + 3D renders.
- **SparkFun Learn**: Fritzing breadboard + schematic + photos; teaches staff to author Fritzing parts.

**Common professional pattern: TWO images per tutorial (wiring view + schematic) plus real photos.**

## Decision

1. **Primary: in-house generator** (done - 130/211 tutorials have embedded diagrams). Extend part art over time in the Fritzing visual language but with ORIGINAL SVG artwork (avoids Fritzing's CC BY-SA + part-graphics clause entirely).
2. **Add schematic views later** via Schemdraw (MIT) as the second image type - matches RNT/DroneBot house style.
3. **Wokwi embeds** as a differentiator for tutorials whose parts exist in Wokwi's library (ESP32/Arduino/Pico live simulation links). Free tier to start.
4. **No diffusion AI images.** LLM may draft netlists as input to the deterministic renderer only.
5. **Small set of OWNED photos** (buy parts once, photograph them) for hero images - not stock.