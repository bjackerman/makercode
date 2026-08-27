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
    track: connectivity
  - platform: pico
    track: outputs
buyUrl: "#buy"
pubDate: 2026-08-15
status: wip
---

The Raspberry Pi Pico is the microcontroller I reach for when I want
something cheap, fast, and easy to deploy. About $4, no soldering
required, and MicroPython makes it feel like a tiny Python computer.

This book covers the three parts of the Pico that matter:

- **MicroPython** (the runtime that makes the Pico feel like a Python
  computer instead of a C microcontroller).
- **PIO** (the Programmable I/O blocks on the Pico; the part nobody
  else teaches well).
- **Wi-Fi** (the Pico W variant; the missing piece for IoT projects
  on the Pico).

The chapters pull from the foundations / sensors / connectivity /
outputs tracks on the Pico. As new tutorials are added in those
tracks, they appear as new chapters here automatically.

## Who this is for

You should be comfortable with basic Python (variables, loops,
functions, modules). If you have never programmed at all, install
Thonny and try a few examples before you buy this book.

You do not need:

- Embedded programming experience.
- A degree in electrical engineering.
- A soldering iron. Every project in this book is breadboard-only.

## What is not in here

This book is MicroPython on the Pico. It is not:

- The C SDK. The Pico C SDK is more powerful and more complex; that
  is a separate book.
- The Pico 2. Most of this book applies to the Pico 2 as well, but
  the RP2350-specific features are not covered here.
- CircuitPython. CircuitPython is Adafruit's MicroPython fork; the
  API is similar but not identical. Most of the patterns apply, but
  specific library names differ.

## What you will need

| Part | Approximate price | Notes |
|---|---|---|
| Raspberry Pi Pico (the $4 version, no Wi-Fi) | $4 | Get the regular Pico, or the Pico H if you want pre-soldered headers. |
| Raspberry Pi Pico W (with Wi-Fi) | $6 | Required for the connectivity chapters. The blue dot near the antenna is the giveaway. |
| USB cable (Micro-USB) | $3 | Data cable, not charge-only. |
| Breadboard | $5 | 830 tie points. |
| Jumper wires (M-M, M-F) | $5 | Two packs. |
| Resistor kit | $8 | 10 ohm to 1M ohm. |
| LEDs | $2 | Twenty or so. |
| Tactile buttons | $1 | Six. |
| DHT22 temperature/humidity | $2 | 4-pin module. |
| WS2812B LED strip (1m, 30 LEDs) | $4 | "NeoPixel" compatible. |
| Servo motor (SG90) | $2 | The small blue one. |
| SSD1306 OLED display (0.96 inch, I2C) | $3 | 128x64. |
| BME280 sensor (I2C) | $5 | For the I2C chapter. |

Total: about $40-60 for everything. You do not need both a regular
Pico and a Pico W; if you only care about Wi-Fi projects, get the W.

You will also need a computer. Thonny (the recommended IDE) runs on
Windows, macOS, and Linux. A laptop from the last 10 years is fast
enough.

## Skip-ahead

If you already have Thonny installed and a Pico with MicroPython
flashed, skip the setup chapter. If you already know PWM, skip the
PWM chapter. The PIO chapter is the unique draw of this book; do
not skip it even if you skim the rest.

The Wi-Fi chapters require the Pico W. If you only have a regular
Pico, skip those.

## Safety

The Pico runs on 3.3V and is USB-powered. There is no mains power, no
lithium batteries, and the highest current involved is from an LED
strip (about 1.5 amps at full white).

A few cautions:

- Do not apply 5V to a Pico GPIO pin. It will damage the chip. Use a
  logic level shifter for 5V sensors.
- The WS2812B LED strip data pin is 5V. Use a level shifter on the
  data line, or use a Pico on 5V (which the Pico does not support
  natively).
- Do not power a servo motor from the Pico's 3.3V rail. Power it from
  the 5V USB rail (which is enough for one small servo) or an
  external supply.

## Production considerations

The Pico is a hobbyist microcontroller, not a product. For a
shipping IoT product, use the ESP32 instead (covered in the IoT
book on this site). For a low-volume industrial project or a
single-unit deployment where reliability matters more than cost, the
Pico W is fine but expect to add:

- Watchdogging (the on-chip watchdog).
- Error logging (the Pico has 2 MB of flash; use some for logs).
- A way to flash firmware updates over Wi-Fi (the OTA chapter).
- An enclosure. The Pico does not have one in the box.

## Appendix: chapter map

The chapters pull from the foundations / sensors / connectivity /
outputs tracks on the Pico. As new tutorials are added in those tracks,
they appear as new chapters here automatically.

**Foundations** (the Pico itself)

- Pico: get started with MicroPython on the Raspberry Pi Pico
- Pico: blink the onboard LED with MicroPython (the 5-minute start)
- Pico: PWM in depth with MicroPython, frequencies and duty cycles
- Pico: I2C in depth with MicroPython, scanners and bus recovery

**Sensors** (reading the world)

- Pico: read a DHT22 with MicroPython

**Connectivity** (talking to the world)

- Pico: UART serial with MicroPython, talking to other chips
- Pico W: serve a web page from the chip over Wi-Fi
- Pico W: publish MQTT messages over Wi-Fi
- Pico W: serve a live sensor dashboard over Wi-Fi
- Pico W: async web server with uasyncio, the modern pattern
- Pico W: Bluetooth Low Energy (BLE) peripheral with MicroPython

**Outputs** (driving things)

- Pico: drive a servo motor with MicroPython
- Pico: use PIO to drive WS2812B LEDs (NeoPixels)

That is the start. As I add more Pico tutorials, they will land in
the matching track here.

Send me the rough edges if you try it. There is a comment thread on
the /books page.

--Brian