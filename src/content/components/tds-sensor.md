---
name: "TDS sensor"
category: sensor
tagline: "Total dissolved solids probe for water quality. Analog out, needs calibration to mean anything."
interfaces: [analog]
voltage: "3.3-5V"
priceUSD: 9
specs:
  - k: "Device"
    v: "Total dissolved solids probe"
  - k: "Range"
    v: "0-1000 ppm typical"
  - k: "Interface"
    v: "analog 0-2.3 V out (module)"
  - k: "Calibration"
    v: "1-point with 1413 µS/cm solution strongly recommended"
  - k: "Probe life"
    v: "submerge only the probe tip; connector must stay dry"
pinout:
  - pin: "VCC"
    name: "Power"
    note: "3.3-5V (must match ADC reference)"
  - pin: "AOUT"
    name: "Analog out"
    note: "to ADC pin"
  - pin: "GND"
    name: "Ground"
    note: ""
platforms: [esp32, arduino]
order: 20
---

## What it is

A TDS sensor is the cheap way to answer the question of how much is dissolved in this water, reading 0 to 1000 ppm typically. The probe is two electrodes, the module reads their conductivity, and the output is an analog 0 to 2.3 V signal that lands on any ADC. Honest framing matters with this one: TDS is conductivity wearing a parts-per-million costume, a proxy measurement and not chemistry, and that is exactly right for watching trends: a hydroponic reservoir between dosings, a filter's output against tap water, a tank drifting over a week. It is not a laboratory instrument. Used as a trend meter it earns its $9; treated as a certificate of purity it misleads people, and I would rather say that here than have you find it after trusting a number.

## How it talks

Wiring is three pins: VCC, AOUT to an ADC pin, GND, with VCC matched to your ADC reference (3.3 to 5V, and the matching matters, because the output scales with the supply it runs on). Firmware shape: average a pile of ADC samples (the probe is noisy, so I grab 20 to 30 and take the median), apply the temperature correction, then map voltage to ppm with the linear conversion from the module's reference formula. Calibrate on day one: a single point against a 1413 µS/cm standard solution is strongly recommended, takes ten minutes, and matters more than any firmware refinement, because the factory constants run tens of percent optimistic in both directions. On ESP32, remember the built-in ADC is nonlinear near its extremes, so use the calibrated ADC reader or average harder and stay off the top of the range.

## Gotchas

Submerge only the probe tip: the connector at the top must stay dry, because water wicks down inside the cable jacket, corrupts the reading, and eventually corrodes the pins. Match VCC to the ADC reference, or every conversion is silently scaled wrong and the numbers look plausible anyway, which is worse than an error message. Do not leave the probe powered underwater around the clock, because the electrodes erode; I switch probe power from a spare GPIO and sample for a few seconds each minute instead, and the probe lasts far longer that way. Expect the reading to wander as temperature shifts, and rinse the probe between solutions before chasing a drift that was really residue. And keep the number in context: TDS cannot tell good minerals from bad ones, so it watches change, it does not certify water safe to drink.
