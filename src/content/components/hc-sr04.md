---
name: "HC-SR04"
category: sensor
tagline: "The $2 ultrasonic distance sensor. Two GPIO pins and math gets you centimeters."
interfaces: [gpio]
voltage: "5V"
priceUSD: 2
specs:
  - k: "Sensor"
    v: "Ultrasonic distance"
  - k: "Range"
    v: "2-400 cm"
  - k: "Accuracy"
    v: "±3 mm ideal, ±1 cm real bench"
  - k: "Beam width"
    v: "~15° cone"
  - k: "Freq"
    v: "40 kHz"
  - k: "Trigger"
    v: "10 µs HIGH pulse"
  - k: "Echo"
    v: "pulse width proportional to distance"
  - k: "Note"
    v: "echo pin is 5V - level-shift to ESP32 (divider)"
pinout:
  - pin: "VCC"
    name: "Power"
    note: "5V"
  - pin: "TRIG"
    name: "Trigger input"
    note: "any GPIO out"
  - pin: "ECHO"
    name: "Echo out"
    note: "5V! level-shift to 3.3V MCU"
  - pin: "GND"
    name: "Ground"
    note: ""
platforms: [esp32, arduino]
order: 14
---

## What it is

The HC-SR04 is the two-dollar ultrasonic tape measure. It fires a 40 kHz ping through a 15-degree cone and times how long the echo takes to come back, which converts to distance. Usable range runs 2 cm out to about 400 cm, and against a flat hard wall I get within about 3 mm; on a real bench with soft or angled targets, call it a centimeter tolerance and plan around it. The interface could not be smaller: one GPIO to fire a 10 microsecond trigger pulse, one GPIO to read the returning echo. Water tank levels, parking sensors, robot bumpers, presence switches: this sensor has probably appeared in every maker project ever published, and the reputation is earned.

## How it talks

Trigger and echo, that is the whole protocol. Drive TRIG high for 10 microseconds and the ECHO pin goes high for an interval proportional to the round trip. Measure that pulse width (pulseIn on Arduino, a hardware timer on ESP32, where the same job is far more accurate) and divide by about 58 microseconds per centimeter to get distance. The sensor runs on 5V, and the trigger input happily accepts a 3.3V pulse on most modules, so ESP32 projects work on the sending side. The echo line is the one to respect: it swings all the way to 5V on its output, and an ESP32 GPIO caps out at 3.3V, so a two-resistor divider sits between them. Space the pings out too, 60 ms or more between cycles, because a fresh trigger sent before the last echo returns makes the two measurements argue with each other.

## Gotchas

The gotchas are mostly environmental. Soft surfaces (fabric, foam, carpet) swallow the ping and read as no echo at all. Angled surfaces deflect it sideways and return phantom distances. Two sensors close together hear each other's pings, so stagger their triggers or space the modules out. Electrically, the one that matters most on ESP32 projects is the echo line: people wire it to a GPIO directly, get lucky for a while, and then that pin dies quietly. Use the divider from day one, and do not power the module from a 3.3V regulator either, because the transmitter needs the full 5V rail to make a ping that reaches the far end of its range. Expect noisy numbers too, a single ping wobbles, so take a small median of, say, five pings before acting on the value. The module is cheap and dumb; the code around it is what makes it good.
