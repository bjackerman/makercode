---
title: "Pico and MicroPython: from setup to PIO"
subtitle: "The fastest path from a Pico in a box to projects that use MicroPython, PIO, Wi-Fi, and sensors."
summary: "The Raspberry Pi Pico is the microcontroller I reach for when I want something cheap, fast, and easy to deploy. This book covers MicroPython, PIO, and Wi-Fi."
price: "$22"
cover: "#3b1f8a"
chapters: []
tracks:
  - platform: pico
    track: foundations
  - platform: pico
    track: sensors
  - platform: pico
    track: outputs
  - platform: pico
    track: connectivity
buyUrl: "#buy"
pubDate: 2026-08-15
status: wip
---

The Raspberry Pi Pico is the microcontroller I reach for when I want
something cheap, fast, and easy to deploy. The W version adds Wi-Fi. This
book covers both, with MicroPython as the language.

The book is structured in three parts (mapped to four tracks):

**Foundations.** Install MicroPython, run your first script, control the
onboard LED.

**Sensors + Outputs.** Drive a servo, read a DHT22, use PIO to drive an
LED strip without blocking the CPU.

**Connectivity.** Connect to a network on the Pico W, serve a web page,
push sensor readings to a dashboard.

By the end of the book you can build:

- A Wi-Fi connected weather station with multiple sensors.
- An LED strip project driven by PIO (smooth animations, no CPU usage).
- A small web-based controller for any project with buttons and sliders.

What is not in here:

- The Pico 2 (Pico 2 vs Pico 1 differences). Mentioned briefly, not
  covered in depth.
- C SDK. The book is MicroPython-only.
- Bluetooth. The Pico does not have Bluetooth.

This is the book I wish I had when I bought my first Pico and stared at the
documentation wondering where to start.
