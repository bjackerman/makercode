---
name: "Raspberry Pi Pico 2"
category: board
tagline: "The 150 MHz RP2350 board that costs $5 and starts like a USB stick."
interfaces: [gpio, i2c, spi, uart, usb]
voltage: "3.3V"
priceUSD: 5
specs:
  - k: "Board"
    v: "Raspberry Pi Pico 2 (RP2350)"
  - k: "CPU"
    v: "Dual Cortex-M33 150 MHz (RISC-V option)"
  - k: "RAM"
    v: "520 KB"
  - k: "PIO"
    v: "3 PIO state machines"
  - k: "Logic"
    v: "3.3V"
  - k: "ADC"
    v: "3x 12-bit"
  - k: "USB"
    v: "micro-USB mass-storage drag-drop UF2"
pinout:
  - pin: "GP4/GP5"
    name: "I2C0 SDA/SCL"
    note: "one of many mapped pins"
  - pin: "GP16-18"
    name: "SPI0 RX/CS/SCK"
    note: ""
  - pin: "GP26-28"
    name: "ADC0-2 + GPIO"
    note: "also 1-Wire capable"
  - pin: "VSYS"
    name: "1.8-5.5 V input"
    note: ""
  - pin: "3V3(OUT)"
    name: "3.3V rail out"
    note: "for sensors"
platforms: [pico]
order: 5
---

## What it is

The Pico 2 is the 5-dollar board I keep reaching for when a project needs GPIO muscle without a whole Linux machine. The RP2350 inside runs dual Cortex-M33 cores at 150 MHz (with a RISC-V option if that is your thing), packs 520 KB of RAM, and speaks 3.3 V logic throughout. The hardware ADCs are 12-bit and there are three of them, which covers a handful of analog inputs without an external chip. Programming is drag-and-drop: hold BOOTSEL, plug in the micro-USB cable, drop a UF2 file onto the drive that appears, done. It is the difference between a microcontroller project and an IT project, and most weekend builds want the first one. I keep one on every bench hook, because it is the fastest path from idea to blinking thing.

## How it talks

GPIO is the star: 26 usable pins carrying all the usual I2C, SPI, and UART mappings (GP4 and GP5 for I2C0, GP16 through GP18 for SPI0, among other options), with GP26 to GP28 doubling as the ADC0 through ADC2 inputs and 1-Wire-capable pins. The three PIO state machines are the feature that separates the Pico from every other microcontroller in the price class: they can bit-bang protocols the hardware does not natively support, and they hold timing perfectly even when the CPU is busy. Power is flexible too, since VSYS accepts 1.8 to 5.5 V so battery projects wire up directly, and the 3V3(OUT) pin offers a clean 3.3 V rail for sensors. Startup is instant, so a Pico attached to a door sensor wakes, checks, and sleeps back down before a Pi has finished booting.

## Gotchas

Everything is 3.3 V logic, so a 5 V sensor output needs a level shifter or a divider before it meets a GPIO, and back-feeding 5 V into a pin is not forgiving at all. The three ADC channels map to specific pins (GP26 to GP28), not to whatever is free, and analog readings pick up noise from code running next door, so average samples when precision matters. Pin current is modest, so motors and relays always want a driver stage. USB is still micro-USB, and the UF2 drag-and-drop flow works best when you hold BOOTSEL before plugging in, not after. When a PIO program misbehaves, the bug usually lives in the state machine config; the PIO section of the datasheet is dense but it is the only map. On battery builds, deep sleep drops the draw to microamps, but only if every peripheral sleeps with it, so check the whole rail.
