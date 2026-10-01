---
name: "LDR photoresistor"
category: sensor
tagline: "The $1 light sensor. A resistor that changes with light and a divider to read it."
interfaces: [analog]
voltage: "n/a"
priceUSD: 1
specs:
  - k: "Device"
    v: "Photoresistor (CdS cell)"
  - k: "Behavior"
    v: "resistance drops with light: ~1 MΩ dark, ~10 kΩ day, ~few hundred Ω bright"
  - k: "Wiring"
    v: "voltage divider with 10 kΩ fixed resistor"
pinout:
  - pin: "Leg 1"
    name: "Divider node"
    note: "to ADC via junction with 10k"
  - pin: "Leg 2"
    name: "VCC or GND"
    note: "depends on divider direction"
platforms: [esp32, arduino, pico]
order: 27
---

## What it is

The LDR is the cheapest way to give a project an opinion about light, and I use it whenever dark-versus-bright is the actual question. It is a CdS photoresistor, and resistance drops hard as light goes up: near 1 megohm in the dark, about 10 kilohms in normal daylight, and a few hundred ohms under bright sun. That swing is enormous, which is why a plain voltage divider picks it up fine with no amplifier and no calibration. For a dollar you get dusk detection for a night light, a sensor that reports whether the porch light actually came on, or a beam-break trigger for the workshop door. What you do not get is precision; two cells from the same bag will disagree with each other, and readings wander over months.

## How it talks

It is a two-leg part, so there is nothing to configure and nothing to program. The standard wiring is a voltage divider with a 10 kilohm fixed resistor: the LDR on one leg, the resistor on the other, and the junction in the middle runs to an ADC pin. Which leg goes to VCC and which goes to ground depends on whether you want the reading to climb or fall as light increases (either direction works, just pick one and stay consistent in code). On a Pico or ESP32 the built-in ADC handles it directly, on an Arduino any analog pin does, and on a Raspberry Pi you need an MCP3008 since the Pi has no analog inputs at all. Read the junction, compare it against a threshold you measured at the light level you care about, and you are done.

## Gotchas

Expect drift, not repeatability. Response is slow (a big change in light can take seconds to settle), and the cell remembers its last exposure a little, so a bright flash skews the next few readings. Thresholds measured indoors move outdoors, so calibrate where the sensor will actually live, not on the desk. CdS cells also react differently to LED light than to daylight, which surprises people who tune under a desk lamp and deploy under the sun. Keep the divider resistor at 10 kilohms without a specific reason otherwise: much larger and the ADC input sees a high impedance that skews readings, much smaller and you burn current for nothing in a circuit that will run unattended for months.
