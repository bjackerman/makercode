---
name: "NEO-6M GPS"
category: sensor
tagline: "GPS module with 2.5 m accuracy over UART. Antenna position is the whole game."
interfaces: [uart]
voltage: "2.7-3.6V"
priceUSD: 11
specs:
  - k: "Device"
    v: "u-blox NEO-6M GPS module"
  - k: "Position accuracy"
    v: "2.5 m CEP"
  - k: "Cold start"
    v: "~30 s, hot ~1 s"
  - k: "Interface"
    v: "UART 9600 baud default (NMEA)"
  - k: "Update rate"
    v: "1 Hz (5 Hz max NEO-6M V3)"
  - k: "Antenna"
    v: "external ceramic patch; needs sky view indoors-fails"
  - k: "Note"
    v: "RX pin on module is 3.3V logic - direct to ESP32 OK"
pinout:
  - pin: "VCC"
    name: "Power"
    note: "3.3-5V (module regulator)"
  - pin: "GND"
    name: "Ground"
    note: ""
  - pin: "TX"
    name: "Module transmit"
    note: "to MCU RX"
  - pin: "RX"
    name: "Module receive"
    note: "from MCU TX (leave unused = OK)"
  - pin: "PPS"
    name: "Pulse per second"
    note: "1 Hz time sync, optional"
platforms: [esp32, arduino, pico]
order: 24
---

## What it is

The NEO-6M is the GPS module that taught most of us how NMEA sentences work, me included. It is a u-blox receiver, accurate to about 2.5 m in open sky, once it has satellites and says so. A cold start takes about 30 seconds to lock, and a warm restart about 1 second, so patience on first power-up is normal behavior, not a bug. The default UART runs 9600 baud and talks NMEA text, which is verbose but human-readable and trivially parseable. The update rate is 1 Hz (the V3 firmware manages 5 Hz if you configure it), which is plenty for a tracker. For about 11 dollars it stays the cheapest way to put honest coordinates on a project. It is old enough that tutorials write themselves around it, and boring enough that it just works.

## How it talks

UART, straight across: module TX to microcontroller RX at 9600 baud, with NMEA sentences arriving once a second and starting with dollar-GP. Most projects only read from the module, and its RX line can stay unconnected if you never send commands. The breakout's regulator means the supply tolerates 3.3 to 5 V, and the module's RX pin runs 3.3 V logic, so straight to an ESP32 is fine. A parser library like TinyGPSPlus turns the sentences into latitude, longitude, speed, and time. There is also a PPS pin that pulses once per second, optional, and genuinely worthwhile when the project cares about clock accuracy more than position. Wiring is three or four wires, and any spare hardware UART works. On a Pi I would think twice, since the serial console owns UART0 by default, but on an ESP32 a second hardware UART is free.

## Gotchas

Indoors it fails, quietly: the ceramic patch antenna wants an actual view of the sky, so a windowsill can still take minutes to lock and a basement never will. Test outside first whenever a GPS project misbehaves. A cold start taking around 30 seconds is normal, not a fault, so do not rewire the module because it did not find satellites in five. The output is NMEA at 9600 baud and verbose by design; parse it with a library instead of hand-splitting strings. Brownout during a transmit burst can reset the module, which looks like a firmware bug but is a power problem. And when position is marginal, time still is not: the 1 PPS pulse is a cleaner clock signal than any fix-starved coordinate. Keep the antenna upright too; a patch antenna lying face-down loses more sensitivity than distance ever could.
