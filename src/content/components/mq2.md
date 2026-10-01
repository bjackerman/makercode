---
name: "MQ-2"
category: sensor
tagline: "Gas and smoke sensor. Needs burn-in and a heater current budget to be useful."
interfaces: [analog, gpio]
voltage: "5V"
priceUSD: 3
specs:
  - k: "Device"
    v: "Gas sensor (LPG, propane, methane, smoke)"
  - k: "Preheat"
    v: "24-48 h burn-in for real calibration; minutes for bench use"
  - k: "Output"
    v: "analog resistance change (module: comparator DO + analog AO)"
  - k: "Gotcha"
    v: "heater draws ~150 mA - not for battery projects"
pinout:
  - pin: "VCC"
    name: "Power"
    note: "5V (heater)"
  - pin: "GND"
    name: "Ground"
    note: ""
  - pin: "DO"
    name: "Digital threshold"
    note: "pot-set"
  - pin: "AO"
    name: "Analog"
    note: "to ADC"
platforms: [arduino, esp32]
order: 26
---

## What it is

The MQ-2 is the smoke-and-gas sensor from every starter kit, and despite the humble reputation it detects what it says: LPG, propane, methane, and smoke all move its reading. It works by heating a tin-dioxide element and measuring how resistance shifts when target gases land on it. That heater is also its personality: it draws about 150 mA continuously, so this is not a battery project part, and it needs a warm-up before readings mean anything (minutes on the bench, 24 to 48 hours of burn-in if you want a real calibration). For 3 dollars it is a fine alarm-grade detector, meaning it answers is there gas present or not, and a poor precision instrument. Mount it where air actually moves, because a sensor in a sealed box measures the box. I keep one on the shelf above the soldering bench, exactly for the reason you would guess.

## How it talks

Modules give you two outputs, and both are useful. AO is the analog output, a voltage that moves as gas concentration changes; feed it to an ADC, which on a Pi means an MCP3008. DO is a comparator output whose threshold you set with the onboard potentiometer, so it just goes high or low like a plain GPIO signal. Power it from 5 V, because the heater needs the voltage, and give it a few minutes to settle before trusting numbers. The bench routine is simple: log a baseline reading in clean air, then treat sustained deviations from that baseline as the event. The digital output alone is enough for a dumb alarm; the analog output is what tells you how fast the situation is getting worse.

## Gotchas

The warm-up rule is real: readings in the first minutes after power-on drift downward and will false-alarm you, and for honest thresholds there is no software shortcut around the 24 to 48 hour burn-in. The 150 mA heater also punishes weak power; USB power banks and small regulators sag, and a sagging heater makes readings wander. The potentiometer sets the digital threshold against clean air, and it needs retuning whenever the sensor moves to a new baseline, like a different room. These sensors cross-react too, so perfume and isopropyl alcohol trigger it exactly like propane (which surprises everyone the first time). Treat it as an early-warning tripwire, and verify anything serious with a real detector. Ventilation matters (e.g. a garage with the door closed builds up fumes from stored paint thinner that cross the sensor), so think about airflow before you position it.
