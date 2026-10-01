---
name: "Relay module"
category: driver
tagline: "Switch real loads with an opto-isolated relay. Mains safety starts here."
interfaces: [gpio]
voltage: "5V"
priceUSD: 3
specs:
  - k: "Device"
    v: "Electromechanical relay 1-8 channel"
  - k: "Coil"
    v: "5V, ~70 mA per channel - transistor driven on module"
  - k: "Contacts"
    v: "10 A 250 VAC / 30 VDC max (NO)"
  - k: "Trigger"
    v: "active LOW on most modules (IN low = ON)"
  - k: "SAFETY"
    v: "mains wiring kills - use opto-isolated module, commonsense enclosures"
pinout:
  - pin: "VCC"
    name: "Coil power"
    note: "5V"
  - pin: "GND"
    name: "Ground"
    note: ""
  - pin: "IN"
    name: "Trigger"
    note: "active LOW on most modules"
  - pin: "COM / NO / NC"
    name: "Contact terminals"
    note: "load circuit"
platforms: [esp32, arduino, pico]
order: 41
---

## What it is

A relay module is how a 3.3V microcontroller switches loads that would eat it: pumps, lights, solenoids, contactors. The common blue boards come in 1, 2, 4, and 8 channel versions, and each channel is an electromechanical relay with a 5V coil (about 70 mA per channel) driving contacts rated 10 A at 250 VAC or 30 VDC, normally open by default. The transistor driver lives on the module, so the MCU supplies only logic, never coil current. I buy the opto-isolated version for anything near mains, and I read the safety line on the spec sheet as a warning rather than a feature: mains wiring kills, so the enclosure, the insulation, and the wiring habits matter far more than which board you ordered.

## How it talks

Wiring is VCC to 5V, GND to ground, IN to a GPIO, and the load circuit through COM and NO (or NC when you want the load energized while the MCU is powered down). Expect inverted logic up front: most of these modules trigger active LOW, so a pin pulled low energizes the coil and clicks the relay on, and a pin left HIGH means the load is off. That is deliberate (it keeps the relay off and the input defined through microcontroller boot and reset), but your firmware has to agree with it, so write the sketch so a known HIGH state at startup matches a safe load state rather than a surprise. One more nice property: the click is audible, and on an 8 channel board cycling through states you can hear exactly which channel misbehaved before the test rig tells you.

## Gotchas

Coil current adds up: about 70 mA per channel means a full 8 channel board wants over half an amp of 5V, so give the module bank its own supply or channels drop out under load, and no 3.3V regulator has any business feeding it. For mains work the opto-isolated module is the minimum, and the isolation is worthless if mains wires run loose across the bench, so use a real enclosure and strain relief on every conductor. The 10 A contact rating is a ceiling, not a target, and inductive loads (motors, solenoids) want generous margin or the contacts weld shut eventually. When a relay clicks but the load does nothing, check the commons and the screw terminals before rewriting any code; the wiring is guilty more often than the sketch.
