---
title: "Build a Smart Home Sensor Network"
subtitle: "10 video lessons walking through a complete home sensor network from scratch."
summary: "Wire up sensors, set up MQTT, build a dashboard, and deploy it to a Pi. The course version of the home automation material, with the wiring mistakes edited out."
price: "$49"
lessons: 10
hours: 4
buyUrl: "#buy"
pubDate: 2026-08-15
status: wip
---

This course is the video version of the home automation book, with the
project broken into 10 lessons you can complete in an afternoon.

The 10 lessons walk through one project end to end: a Raspberry Pi
running Mosquitto (MQTT broker) and Node-RED (dashboard), with
multiple ESP32 sensors around the house reporting temperature and
humidity. By the end of the course you have shipped a working home
sensor network that you can check from any phone on the network.

The course assumes you have used a Raspberry Pi before. If you have
not, start with the free headless setup tutorial on this site, then
come back to the course.

## Lesson 1: set up the Raspberry Pi headlessly

What you will build: a Raspberry Pi 4 with Raspberry Pi OS Lite,
configured for SSH access from your laptop, no monitor required.

What you will learn:
- Raspberry Pi Imager (the official flashing tool).
- The "lite" image and why it is the right pick for servers.
- The SSH key pattern (no password login).
- The static IP pattern (so you always know where to find the Pi).

Length: 20 min.

## Lesson 2: install Mosquitto (the MQTT broker)

What you will build: a working MQTT broker on the Pi that other
devices on the network can connect to.

What you will learn:
- What MQTT is (and is not).
- The mosquitto package (the broker) and mosquitto-clients (for
  testing).
- The mosquitto.conf file (allowing anonymous connections on the
  local network).
- The mosquitto_pub and mosquitto_sub commands (the test tools).
- Why you need mosquitto-clients even on the server (to verify the
  broker works).

Length: 25 min.

## Lesson 3: wire a DHT22 to an ESP32

What you will build: an ESP32 with a DHT22 temperature/humidity
sensor, reading data and printing it to Serial.

What you will learn:
- The wiring (3 wires, 1 resistor).
- The DHT library (and the 2-second minimum interval gotcha).
- The isnan() check (garbage reads happen; do not use them).

Length: 20 min.

## Lesson 4: publish readings over MQTT

What you will build: the ESP32 publishes the DHT22 reading to
Mosquitto every 30 seconds.

What you will learn:
- The PubSubClient library.
- The topic naming pattern (home/kitchen/sensor vs home/bedroom/
  sensor).
- The reconnect logic (the broker is down sometimes; handle that).
- The retained message pattern (the broker remembers the last value
  for new subscribers).

Length: 25 min.

## Lesson 5: build a Node-RED dashboard

What you will build: a Node-RED flow that subscribes to MQTT, parses
the JSON, and shows a gauge for temperature and humidity.

What you will learn:
- The Node-RED install (the official one-line script).
- The MQTT input node (subscribe to home/+/sensor with the
  wildcard).
- The JSON parser node (parse the payload).
- The function node (extract the room name from the topic).
- The gauge node (display the value).

Length: 30 min.

## Lesson 6: add more sensors (BME280, DS18B20)

What you will build: a second sensor using the BME280 (temperature,
humidity, pressure), and a third sensor using the DS18B20 (single-
wire temperature, multiple sensors on one pin).

What you will learn:
- The I2C bus pattern (multiple devices, two wires, addresses).
- The OneWire protocol (DS18B20's single-wire trick).
- The room-by-room scaling pattern (one Node-RED flow per room,
  one shared dashboard).

Length: 35 min.

## Lesson 7: set up Home Assistant and the MQTT integration

What you will build: Home Assistant running on the Pi, with the MQTT
integration reading from Mosquitto.

What you will learn:
- Home Assistant Container (the recommended install for a Pi).
- The MQTT integration (auto-discovery picks up the sensor
  topics).
- The entities registry (HA's view of your sensors).
- The history view (the chart that makes the data useful).

Length: 25 min.

## Lesson 8: build automations

What you will build: an automation that turns on a smart plug when
the kitchen temperature drops below 18 C.

What you will learn:
- The automations editor (the GUI).
- Triggers (when temperature drops below).
- Conditions (only if it's between 6 am and 10 pm).
- Actions (turn on the smart plug).
- The YAML view (for complex rules the GUI cannot express).

Length: 30 min.

## Lesson 9: add a Telegram bot for notifications

What you will build: an automation that sends a Telegram message when
the front door PIR sensor fires.

What you will learn:
- The Telegram bot setup (BotFather, the token, the chat ID).
- The Telegram integration in Home Assistant.
- The notify service (the abstraction that lets you send to Telegram,
  email, SMS, or anything else with one config change).
- The "send a photo too" pattern (for cameras).

Length: 20 min.

## Lesson 10: deploy OTA updates

What you will build: the ability to push new firmware to all the
ESP32 sensors over Wi-Fi, with no USB cable required.

What you will learn:
- The ArduinoOTA library.
- The mDNS hostname (each ESP32 responds to its own .local name).
- The "fleet update" pattern (one script, many chips, one at a time).
- The "it broke, what now" fallback (the bootloader rolls back if the
  new firmware does not check in).

Length: 25 min.

## By the end of the course you have

- Multiple ESP32 sensors reporting temperature and humidity.
- A Pi running MQTT, Node-RED, and Home Assistant.
- A web dashboard you can view from any phone on the network.
- Telegram notifications for automations.
- OTA firmware updates so you never have to climb a ladder.

## What you will need

- 2-3 ESP32 boards (about $15)
- 2-3 DHT22 or BME280 sensors (about $6)
- A Raspberry Pi 4 (2 GB RAM minimum; about $35)
- A microSD card (32 GB; about $8)
- USB cables, jumper wires, breadboards
- A 2.4 GHz Wi-Fi network

Total parts cost is about $100. The Pi and ESP32s are reusable across
projects, so the cost amortizes.

## How to take the course

The lessons are numbered in the order you should watch them. Each
lesson assumes you completed the previous one. If you already have a
Pi running and Mosquitto installed, you can skip Lessons 1 and 2. But
do the rest in order.

Total running time: about 4 hours of video, plus another 6-8 hours
of hands-on building. The course is a long weekend or two evenings
project.

Send me the rough edges if you try it. There is a comment thread on
the /courses page.

--Brian