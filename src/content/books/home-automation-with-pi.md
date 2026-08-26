---
title: "Home Automation with Raspberry Pi"
subtitle: "Pi-hole, Mosquitto, Node-RED, Samba, and the dozen small services that turn a Pi into a home server."
summary: "A Pi running about a dozen small services is the home automation hub I have been running for three years. Stable. Cloud-independent."
price: "$24"
cover: "#0f172a"
chapters: []
tracks:
  - platform: raspberry-pi
    track: foundations
  - platform: raspberry-pi
    track: sensors
  - platform: raspberry-pi
    track: connectivity
buyUrl: "#buy"
pubDate: 2026-08-15
status: wip
---

A Raspberry Pi running about a dozen small services is the home automation
hub I have been running for three years. It is not flashy. It is stable.
It does not depend on a cloud provider staying in business.

This book walks through every service I run on my Pi, in the order I
installed them:

1. The headless setup (so you can SSH into a Pi without ever plugging in
   a monitor).
2. Pi-hole (block ads and trackers network-wide).
3. Mosquitto (a local MQTT broker for your sensors).
4. Node-RED (visual automations that wire sensors to actions).
5. A sensor logger in Python (read sensors, save to a database).
6. Samba (file sharing so your family can back up to the Pi).

The point is the integration: each service talks to the others. Pi-hole
sends DNS queries, Mosquitto routes messages, Node-RED reads from
Mosquitto and writes to Pi-hole.

By the end of the book you have a Pi that:

- Blocks ads on every device in the house.
- Receives sensor readings from any number of ESP32s.
- Runs automations on those sensors.
- Logs everything for later analysis.
- Shares files to every computer on the network.

What is not in here:

- Home Assistant. It is great; this book is the "lighter weight" version
  for people who prefer command-line control.
- Cloud integrations (Alexa, Google Home). Local-only.
- Camera or vision projects. That is a separate book.
