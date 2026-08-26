---
title: "IoT with ESP32: from sensor to dashboard"
subtitle: "The complete path from a wired-up sensor to a web dashboard you can check from your phone."
summary: "ESP32 reads a sensor, sends readings over Wi-Fi, and a phone on the same network shows them on a web page. This book is the pattern, in nine chapters."
price: "$29"
cover: "#1e3a8a"
chapters: []
tracks:
  - platform: esp32
    track: foundations
  - platform: esp32
    track: sensors
  - platform: esp32
    track: connectivity
  - platform: esp32
    track: power
buyUrl: "#buy"
pubDate: 2026-08-15
status: ready
---

The complete path from a wired-up sensor to a web dashboard you can
check from your phone.

The point is not the project. The point is to internalize the pattern.
Once you understand "ESP32 reads sensor, publishes over MQTT,
dashboard reads from MQTT," every IoT project is a variation. Temperature
monitoring. Soil moisture for the garden. Air quality in the bedroom.
Doorbell that pings your phone. Same code shape, different sensors.

I built the first version of this book for myself in 2024, after I
spent three weekends debugging a weather station that I could not get to
connect to my Wi-Fi reliably. The problem was not the weather station.
The problem was that I had not internalized the pattern yet. I was
treating each project as a new invention. They are not. They are the
same five steps in different costumes.

This book is those five steps. The ESP32 hardware layer. The sensor
layer. The Wi-Fi layer. The publish layer. The dashboard layer. Each
chapter is a small, focused tutorial that builds on the last one. If
you read them in order and build along, you will end up with a working
sensor network that publishes to a dashboard you can check from any
browser on the same network.

The chapters pull from the four foundations / sensors / connectivity /
power tracks on the ESP32. As new tutorials are added in those tracks,
they show up as new chapters automatically.

## What is in here

The book covers one pattern: an ESP32 reads a sensor, publishes the
reading over Wi-Fi, and a dashboard on the same network displays it.
Nine chapters walk through the pattern end to end:

1. The hardware layer (the ESP32 itself, the toolchain, GPIO basics,
   analog reads, PWM, deep sleep)
2. The sensor layer (DHT22, BME280, DS18B20, ultrasonic, PIR, IR, soil
   moisture, BH1750, MQ-2, ACS712, MPU6050, and a few more)
3. The Wi-Fi layer (connecting, the reconnect logic that keeps it
   stable, mDNS so the chip responds to a friendly name, captive
   portal for first-time setup)
4. The publish layer (MQTT, HTTPS to a real API, ESP-NOW for peer-to-
   peer, ESP-MESH for multi-hop networks, BLE for phone-based
   dashboards)
5. The dashboard layer (web server on the ESP32 itself, JSON APIs,
   the OLED option for local display, the Wi-Fi web server with
   sensor graphs)
6. The power layer (18650 battery + TP4056, solar for perpetual
   operation, USB battery bank and its gotcha, HLK-PM01 for mains,
   supercapacitor for graceful shutdown)
7. The maintenance layer (OTA firmware updates so you do not have to
   pull the chip out and plug in USB every time)
8. The capstones (a weather station project, a plant monitor with auto-
   watering, a home sensor hub with multiple rooms, a trail camera
   on solar)
9. The troubleshooting layer (the gotchas that trip up beginners, and
   how to debug them when they hit)

Each chapter is a standalone tutorial on this site. The book is the
path through them.

## What is NOT in here

- Cloud services (AWS, Azure, GCP). The whole book is local-only. Your
  data stays on your network. No accounts, no API keys, no monthly
  fees.
- ESP-IDF (the official framework). All examples use the Arduino IDE
  with the ESP32 boards manager. ESP-IDF is more powerful and more
  complex; the Arduino path is enough for 95% of IoT projects.
- BLE. That is a separate book (in progress: ESP32 Bluetooth Projects).
- Custom PCB design. All projects use off-the-shelf modules and
  breakout boards.

## Who this book is for

You should be comfortable with basic electronics (LED, button, resistor,
breadboard) and basic programming (variables, loops, functions). If
you have done a few Arduino projects and want to move into IoT, this
book is the right next step. If you have never used a microcontroller,
start with the Blink tutorial on this site and come back when you have
it working.

You do not need:

- A degree in electrical engineering. The book explains everything you
  need to know.
- Soldering experience. Every project in this book is breadboard-only.
- An expensive parts collection. The most expensive project (the trail
  camera) is about $50 in parts. Most are under $20.
- A workshop. A desk with a USB port is enough.

## The hardware you need

- One ESP32 dev board (the standard 30-pin model; about $5)
- A USB cable (Micro-USB or USB-C, depending on the board)
- A few sensors (DHT22, BME280, button, LED, resistor)
- A breadboard and jumper wires
- A computer with the Arduino IDE

That is the minimum. For the later chapters you will add:

- A BME280 breakout (for temperature, humidity, pressure)
- A soil moisture sensor (for plant projects)
- A PIR motion sensor (for security projects)
- A 18650 + TP4056 battery board (for portable projects)
- A small solar panel (for outdoor projects)

All of these are $2-10 each from any electronics supplier.

## How to read this book

The chapters are designed to read in order. The hardware chapter sets
up the toolchain. The sensor chapter uses the toolchain. The Wi-Fi
chapter uses the sensors. And so on.

If you already know how to install the ESP32 toolchain, skip chapter 1.
If you already know how to wire a DHT22, skip chapter 2. But read the
chapters you have not done. Each one builds on the last.

The book ends with a capstone project that uses everything. If you
read through to the end and build the capstone, you will have a
working IoT project that publishes real sensor data to a real
dashboard. That is the goal.

## A note on the voice

I wrote these tutorials in my own voice. That voice is plain,
technical, and a little impatient. I do not use the words that signal
"marketing copy." I explain the gotchas
because I have hit them. I show the math because the math is what makes
the engineering feel like engineering instead of magic.

If the voice does not fit you, the code does. Copy it. Adapt it.
Build the project. The voice is mine; the patterns are yours.

## The current state

This book is in active development. The chapters pull from the
tutorials on this site. As new tutorials are added in the foundations,
sensors, connectivity, or power tracks for the ESP32, they appear as
new chapters here automatically. The book is always growing. That is
also why the price is what it is: you buy the path, not the snapshot.
Any update that adds a chapter ships to you for free.

When you buy the book, you get the PDF, the EPUB, and a license to use
the code in any project you build (commercial or personal). The
tutorials themselves stay free on this site; the book is the ordering
and the synthesis.

Send me the rough edges if you try it. There is a comment thread on
the /books page.

## Appendix: chapter map

The chapters pull from the four foundations / sensors / connectivity /
power tracks on the ESP32. As new tutorials are added in those tracks,
they appear as new chapters here automatically.

**Foundations** (the toolchain and the chip)

- ESP32: install the toolchain the right way
- ESP32: the boot button and boot pins, what they actually do
- ESP32: GPIO basics, digital read, digital write, and the pull-up trick
- ESP32: analog read with the ADC, and why ADC2 is broken on Wi-Fi
- ESP32: PWM on every pin with the LEDC peripheral
- ESP32: read buttons and debounce them in software
- ESP32: use the onboard touch pins as buttons
- ESP32: deep sleep and battery life, the honest numbers

**Sensors** (reading the world)

- ESP32: read a DHT22 temperature and humidity sensor
- ESP32: read a BME280 temperature, humidity, and pressure sensor
- ESP32: read a DS18B20 temperature sensor with OneWire
- ESP32: read an MPU6050 accelerometer and gyroscope over I2C
- ESP32: read an HC-SR04 ultrasonic distance sensor
- ESP32: read a soil moisture sensor (capacitive, not resistive)
- ESP32: measure ambient light in lux with the BH1750
- ESP32: detect motion with a PIR motion sensor
- ESP32: read an MQ-2 gas sensor (the honest reading)
- ESP32: measure DC current with the ACS712 current sensor
- ESP32: receive IR remote signals with the VS1838B

**Connectivity** (talking to the world)

- ESP32: connect to Wi-Fi and stay connected
- ESP32: serve a sensor dashboard from the chip itself
- ESP32: publish MQTT messages to a broker
- ESP32: send HTTPS requests with root CA validation
- ESP32: use mDNS so the chip responds to a friendly name
- ESP32: set up a captive portal for Wi-Fi configuration
- ESP32: advertise as a BLE peripheral with the GATT server pattern
- ESP32: connect to BLE peripherals with the GATT client pattern
- ESP32: ESP-NOW, peer-to-peer messages without a router
- ESP32: ESP-MESH, a self-healing Wi-Fi network
- ESP32: OTA (over-the-air) firmware updates

**Power** (keeping it running)

- ESP32: dev boards vs bare modules, the right pick for battery projects
- ESP32: wire a 18650 battery with a TP4056 charge controller
- ESP32: solar + 18650 battery for perpetual projects
- ESP32: run from a USB battery bank (and why most of them break)
- ESP32: supercapacitor backup for graceful power-off
- ESP32: mains power with the HLK-PM01 isolated supply

**Projects** (the capstones)

- ESP32: build a weather station that logs to Wi-Fi
- ESP32: build a plant monitor with soil moisture and auto-watering
- ESP32: build a home sensor hub with MQTT and Node-RED
- ESP32: build an indoor air quality monitor
- ESP32: build a Wi-Fi doorbell that pushes to your phone
- ESP32: build a solar-powered trail camera

That is 36 tutorials. The book is the path through them, with the
synthesis that does not live in any single tutorial.

--Brian