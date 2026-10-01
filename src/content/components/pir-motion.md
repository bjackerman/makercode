---
name: "HC-SR501 PIR"
category: sensor
tagline: "Passive infrared motion detection for a few dollars. Warmup and pots explained."
interfaces: [gpio]
voltage: "5V"
priceUSD: 3
specs:
  - k: "Sensor"
    v: "Passive infrared (HC-SR501)"
  - k: "Detection range"
    v: "up to 7 m, <110° cone"
  - k: "Output"
    v: "3.3V HIGH while motion (some clones 5V)"
  - k: "Hold time"
    v: "adjustable ~5 s - 5 min (orange pot)"
  - k: "Sensitivity"
    v: "adjustable range pot (yellow)"
  - k: "Retrigger"
    v: "H (repeat) / L (single) jumper"
  - k: "Warmup"
    v: "60 s after power - false triggers until stable"
pinout:
  - pin: "VCC"
    name: "Power"
    note: "5V"
  - pin: "OUT"
    name: "Motion output"
    note: "HIGH on motion - check 3.3V vs 5V with a meter first time"
  - pin: "GND"
    name: "Ground"
    note: ""
platforms: [esp32, arduino, pico]
order: 15
---

## What it is

The HC-SR501 is the 3-dollar motion sensor on the corner of every alarm build I have ever made, and I keep buying them because they just work. It is passive infrared: it watches for changes in heat, so a warm body walking through its cone trips it, while a warm room sitting still does not. Detection reaches up to 7 m across a cone a bit under 110 degrees wide, and the board has two potentiometers (one for range, one for hold time) plus a jumper for retrigger behavior. Because it is passive, it draws almost nothing, and it sees nothing through walls, which is exactly what you want from a sensor that answers one question: is someone here right now. It has outlasted every fancier alternative I tried on these builds (mmWave, camera detection), mostly because it fails silent and cheap rather than loud and expensive.

## How it talks

Three wires and done: 5 V to VCC, ground, and OUT to any GPIO. The output rides high while motion is present, and how long it stays high is the orange pot, adjustable from about 5 seconds up to 5 minutes. Most modules push a 3.3 V signal, but some clones put out the full 5 V, so meter the pin the first time before connecting it to an ESP32 that expects 3.3 V logic. The retrigger jumper decides whether fresh motion extends the output (H mode) or the output pulses once per detection cycle (L mode). No library is needed; poll the pin or hook it to an interrupt and treat rising edges as motion events. Total firmware cost: one if statement. Two of these on opposite corners of a room beat one expensive sensor in the middle, and both cost less than lunch.

## Gotchas

It needs about 60 seconds of warm-up after power, and during that window it false-triggers constantly, so make firmware ignore it until it settles. Moving warm air is motion as far as it cares: heating vents, direct sun through a window, and a radiator under a draft all read as intruders. The output voltage varies between clones (some emit 3.3 V, some the full 5 V), so meter it once before trusting it against a 3.3 V-only microcontroller. In L mode the output ignores new motion until the hold timer expires, which feels like a dead sensor until you flip the jumper to H. The yellow pot changes sensitivity; turn it down in small rooms. And range past roughly 7 m is a brochure claim, not a promise.
