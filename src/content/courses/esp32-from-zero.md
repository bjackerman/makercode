---
title: "ESP32 from Zero: Wi-Fi, MQTT, and OTA"
subtitle: "8 video lessons that get you productive on the ESP32 in one weekend."
summary: "The ESP32 is the microcontroller that ate the hobby. This course teaches the fundamentals: Wi-Fi, MQTT, OTA updates, deep sleep, and the patterns I use in every project."
price: "$39"
lessons: 8
hours: 3
buyUrl: "#buy"
pubDate: 2026-08-15
status: wip
---

This course is for people who have an ESP32 in a drawer, have heard it is
good for IoT projects, and want to actually build something with it.

The 8 lessons walk through one project end to end: a battery-powered
ESP32 temperature sensor that publishes readings over Wi-Fi to an MQTT
broker on your local network, then goes to sleep between readings to
save power. By the end of the course you have shipped a working IoT
device and understand every line of code.

The course assumes you have used an Arduino or similar microcontroller
before. If you have not, start with the free blink tutorial on this site,
then come back to the course.

## Lesson 1: install the toolchain the right way

What you will build: a working Arduino IDE that compiles for the
ESP32, with the right board manager URL, the right USB driver, and the
right port detection.

What you will learn:
- The boards manager URL for the ESP32.
- Why the USB-UART driver is the most common point of failure.
- The "wrong port" gotcha (the IDE does not auto-detect; you pick).
- How to verify the toolchain works (upload the Blink sketch, see the
  built-in LED blink).

Length: 15 min.

Reference: the ESP32 install toolchain tutorial on this site has the
exact steps with screenshots.

## Lesson 2: Wi-Fi bringup with reconnect logic

What you will build: a sketch that connects to your Wi-Fi network and
stays connected through momentary dropouts.

What you will learn:
- The WiFi.begin() call and what happens under the hood.
- The WiFi.status() loop and why most projects get stuck there.
- The WiFi.onEvent() pattern for handling disconnect events.
- The reconnect logic that keeps the ESP32 alive when the router
  reboots.
- Why hardcoding the SSID and password is fine for hobby projects but
  not for products (the captive-portal solution).

Length: 18 min.

## Lesson 3: read a sensor (DHT22)

What you will build: a sketch that reads temperature and humidity from
a DHT22 sensor and prints it to Serial.

What you will learn:
- The DHT library (which is the same library for DHT11, DHT22, DHT21).
- The "min interval 2 seconds" gotcha (the DHT22 needs time to settle
  between reads).
- The reading-a-garbage-value pattern: check isnan() before using the
  value.
- When to use DHT22 vs BME280 (DHT22 is cheaper; BME280 is more
  accurate and gives humidity + pressure).

Length: 20 min.

## Lesson 4: serve a web page from the ESP32

What you will build: a web page hosted on the ESP32 that shows the
current sensor reading.

What you will learn:
- The WebServer library (3 lines to start, 5 lines to add a route).
- The HTML page pattern (minimal CSS, refresh every 5 seconds).
- Why hosting the dashboard on the ESP32 is the right call for one-
  device projects and the wrong call for multi-device projects (use
  Node-RED for that).
- The "phone cannot connect" gotcha (the ESP32's AP is open; some
  phones refuse to connect to open networks without a captive portal).

Length: 25 min.

## Lesson 5: publish over MQTT

What you will build: the ESP32 publishes the sensor reading to an MQTT
broker every 30 seconds. A second sketch subscribes and prints what it
receives.

What you will learn:
- The MQTT pub/sub model (why it is the right protocol for IoT).
- The PubSubClient library.
- The QoS levels (0 vs 1 vs 2; for sensor data, QoS 0 is fine).
- The retained-message pattern (the broker remembers the last value so
  new subscribers get it immediately).
- The "broker is down" pattern: buffer messages locally and retry.

Length: 25 min.

## Lesson 6: subscribe and react to MQTT messages

What you will build: the ESP32 subscribes to a "led" topic and turns
the onboard LED on or off when it receives 1 or 0.

What you will learn:
- The callback function pattern (the library calls your function when
  a message arrives).
- The Arduino JSON library (for parsing the message payload).
- The "JSON for control messages" pattern (cleaner than parsing CSV
  or key=value strings).
- The "command ack" pattern (publish a confirmation back to the
  broker so the sender knows the command landed).

Length: 20 min.

## Lesson 7: deep sleep and timer wake

What you will build: the ESP32 publishes a reading, sleeps for 60
seconds, wakes up, publishes again. The current draw drops from 80 mA
to 10 microamps.

What you will learn:
- The esp_sleep_enable_timer_wakeup() API.
- The RTC_DATA_ATTR attribute for variables that survive sleep.
- The "current draw math" pattern (calculate average current for any
  wake-sleep cycle).
- The "wake from GPIO" pattern (button press to wake; useful for
  battery-powered remote controls).

Length: 20 min.

## Lesson 8: OTA firmware updates

What you will build: the ESP32 hosts a Wi-Fi network that you connect
to from your laptop, browse to its IP address, upload a new
firmware file, and the ESP32 reboots with the new code.

What you will learn:
- The ArduinoOTA library.
- The partition table for OTA (you need a 2nd app partition to hold
  the new firmware).
- The "where is the IP address" pattern (mDNS: the chip responds to
  esp32.local).
- The "rollback if the new firmware crashes" pattern (the bootloader
  notices when the new firmware does not check in and reverts).
- The security caveat (OTA without signing is not safe for
  production; covered in a separate course).

Length: 25 min.

## By the end of the course you can build

- A sensor that publishes to a broker every minute.
- A "remote control" device that listens for commands over MQTT.
- A battery-powered sensor that runs for months on a single charge.
- A fleet of sensors that you can update over the air.

## What you will need

- An ESP32 dev board (about $5)
- A USB cable
- A DHT22 sensor (about $2)
- A Wi-Fi network (2.4 GHz; the ESP32 does not support 5 GHz)
- A computer with the Arduino IDE

That is it. Total parts cost is about $10.

## How to take the course

The lessons are numbered in the order you should watch them. Each
lesson assumes you completed the previous one.

If you already know how to set up the Arduino IDE for the ESP32, skip
Lesson 1. If you already know how to read a sensor, skip Lesson 3.
But watch the lessons you have not done. Each one builds on the last.

Total running time: about 3 hours of video, plus another 3-4 hours of
hands-on building. The course is a weekend project.

Send me the rough edges if you try it. There is a comment thread on
the /courses page.

--Brian