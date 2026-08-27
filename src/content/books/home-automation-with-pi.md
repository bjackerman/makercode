---
title: "Home Automation with Raspberry Pi"
subtitle: "Turn a Raspberry Pi into the brain of your home network. Pi-hole, Mosquitto, Node-RED, Samba, and the dozen small services that turn a Pi into a home server."
summary: "A Pi running about a dozen small services is the home automation hub I have been running for three years. Stable. Cloud-independent. No accounts, no API keys, no monthly fees."
price: "$24"
cover: "#0f172a"
chapters: []
tracks:
  - platform: raspberry-pi
    track: foundations
  - platform: raspberry-pi
    track: connectivity
  - platform: raspberry-pi
    track: outputs
  - platform: raspberry-pi
    track: sensors
buyUrl: "#buy"
pubDate: 2026-08-15
status: wip
---

A Raspberry Pi running about a dozen small services is the home
automation hub I have been running for three years. Stable. Cloud-
independent. No accounts, no API keys, no monthly fees.

This book covers the services I run on my own Pi:

- **Pi-hole** for ad blocking on the whole network.
- **Mosquitto** for an MQTT broker that my ESP32 sensors publish to.
- **Node-RED** for visual automations.
- **Samba** for network file sharing.
- **Home Assistant** as the smart-home hub.
- **WireGuard** for VPN access when I am away from home.
- **Docker** to keep the services isolated and upgrade-safe.

Plus a few smaller utilities (DDNS client, NFS, Tailscale) that round
out the stack.

The chapters pull from the foundations / sensors / connectivity /
outputs tracks on the Raspberry Pi. As new tutorials are added in
those tracks, they appear as new chapters here automatically.

## Who this is for

You should be comfortable with the Linux command line. SSH, apt, and
sudo should not be new words to you. If you have never used a Pi, start
with the headless setup tutorial on this site.

You do not need:

- Home automation experience.
- A degree in computer science. The book explains every service as it
  installs.
- An expensive parts collection. A Pi 4 with a 32 GB SD card is about
  $50.

## What is not in here

This book is the lightweight, command-line, no-cloud alternative to
Home Assistant. If you want a GUI-driven smart home hub that handles
everything for you, install Home Assistant OS and stop here. If you
want to understand what your Pi is doing and stay in control of every
service, this book is the right one.

What I do not cover:

- Cloud integrations (Alexa, Google Home, Apple HomeKit).
- Z-Wave and Zigbee hardware (the book covers Wi-Fi and MQTT, which
  is most of modern home automation).
- Voice assistants.

## What you will need

| Part | Approximate price | Notes |
|---|---|---|
| Raspberry Pi 4 (2 GB or 4 GB) | $35-55 | Pi 5 works too. Pi 3 works for all but Pi-hole. |
| MicroSD card (32 GB or larger) | $8 | SanDisk or Samsung. Avoid no-name brands. |
| Power supply (official USB-C) | $10 | The official Pi supply. Aftermarket supplies cause weird issues. |
| Ethernet cable | $5 | Or use Wi-Fi, but Ethernet is more reliable for a server. |
| Computer for initial setup | (existing) | A laptop with an SD card slot, or a USB card reader. |

Total: about $60-80 for a complete setup. The Pi, SD card, and power
supply are reusable across every project in the book.

You will also need a router on your home network that supports DHCP
(the router your ISP gave you does this by default).

## Skip-ahead

If you already have a Pi running Raspberry Pi OS, skip chapter 1. If
you already know what MQTT is, skip the Mosquitto chapter. The
chapters are independent enough that you can read in any order.

The Docker chapter is recommended reading even if you do not use
Docker for everything; it explains the isolation pattern.

## Safety

A Pi running services on your home network is at very low risk. The
most dangerous thing in this book is:

- A lithium battery in a sensor on your network. Read the IoT book's
  safety section before wiring one.
- A relay module switching mains voltage. Read the warning in the relay
  tutorial before plugging anything in.

Both of these are in the tutorial chapters, not the book itself.

## Production considerations

This book covers running services on your home network. It does not
cover exposing those services to the internet safely. If you want to
access your home network from outside, use:

- WireGuard (chapter 7) on a non-standard port.
- A reverse proxy with TLS (Caddy, not Apache).
- A VPN provider (Tailscale) as a simpler alternative.

What the book does not cover:

- MQTT broker authentication (covered briefly; full auth + ACL setup is
  in a separate tutorial).
- Automated backups. Use restic to back up the Pi to a USB drive or
  cloud storage.
- Monitoring. Prometheus + Grafana on a second Pi is the minimum
  setup that catches service outages.

## Appendix: chapter map

The chapters pull from the foundations / sensors / connectivity /
outputs tracks on the Raspberry Pi. As new tutorials are added in
those tracks, they appear as new chapters here automatically.

**Foundations** (the Pi itself)

- Raspberry Pi: headless setup without a monitor
- Raspberry Pi: GPIO with Python and gpiozero, the right way
- Raspberry Pi: Docker on a Pi 4 or 5, the right way

**Connectivity** (network services)

- Raspberry Pi: install and configure Mosquitto MQTT broker
- Raspberry Pi: run Node-RED for visual automations
- Raspberry Pi: install Home Assistant the right way
- Raspberry Pi: WireGuard VPN, your own private tunnel

**Outputs** (network-facing services)

- Raspberry Pi: serve files on your network with Samba
- Raspberry Pi: run Pi-hole to block ads network-wide

**Sensors** (the hardware side)

- Raspberry Pi: read a DHT22 with Python and the GPIO pins
- Raspberry Pi: use the Pi Camera v3 with libcamera

That is the start. As I add more Pi tutorials, they will land in the
matching track here.

Send me the rough edges if you try it. There is a comment thread on
the /books page.

--Brian