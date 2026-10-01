---
name: "Arduino Uno R3"
category: board
tagline: "The board everyone starts on. 5V logic, 2 KB of RAM, and no power switch to forget about."
interfaces: [gpio, i2c, spi, uart, usb]
voltage: "5V"
priceUSD: 15
specs:
  - k: "Board"
    v: "Arduino Uno R3 (ATmega328P)"
  - k: "Clock"
    v: "16 MHz 8-bit AVR"
  - k: "RAM"
    v: "2 KB - the constraint everybody hits late"
  - k: "Flash"
    v: "32 KB (0.5 KB bootloader)"
  - k: "Logic"
    v: "5V"
  - k: "ADC"
    v: "6x 10-bit"
  - k: "USB"
    v: "ATmega16U2 bridge"
  - k: "Note"
    v: "R4 is a 32-bit Renesas with USB-C - different board, same shape"
pinout:
  - pin: "A4/A5"
    name: "I2C SDA/SCL"
    note: ""
  - pin: "D10-D13"
    name: "SPI (SS/MOSI/MISO/SCK)"
    note: ""
  - pin: "D0/D1"
    name: "UART RX/TX"
    note: "shared with USB - use SoftwareSerial for peripherals"
  - pin: "VIN"
    name: "7-12 V input"
    note: ""
  - pin: "5V/3.3V"
    name: "Power rails"
    note: "3.3V rail max 50 mA"
platforms: [arduino]
order: 2
---

## What it is

The Uno R3 is the board everybody starts on, and honestly a board a lot of us should return to more often. An ATmega328P at 16 MHz, 5V logic, six 10-bit analog inputs, and a shield footprint every accessory since 2010 has assumed. The constraint nobody feels until a month in is RAM: 2 KB. Not 2 MB, 2 kilobytes, and a handful of careless String concatenations will eat it late in a project exactly when you added logging. Flash is 32 KB with half a kilobyte gone to the bootloader. The USB side runs through a separate ATmega16U2, which is why the Uno can pose as a HID keyboard and why it almost never fights you during upload. The R4 is a 32-bit Renesas board in the same shape, a different creature entirely.

## How it talks

It speaks every interface the 328P has: I2C on A4/A5, SPI on D10 through D13 (SS, MOSI, MISO, SCK), and one hardware UART on D0/D1 that shares those pins with the USB bridge, which means a shield or sensor wired there corrupts uploads in confusing ways. The standard trick is SoftwareSerial on two unused pins for anything chatty. The six analog inputs digitize at 10 bits, which is fine for pots, LDRs, and coarse temperature, and wobbly for anything finer (that is where an external ADS1115 earns its keep). Power comes in over USB or through VIN at 7-12V, and the board holds both a 5V rail and a 3.3V rail, though the 3.3V rail only manages about 50 mA. It is a simple machine, and I mean that as praise.

## Gotchas

The classic Uno pain is the D0/D1 fight: a serial peripheral wired to pins 0 and 1 blocks uploads until it is unplugged, and random bytes on the bus cost people hours. Second: the 3.3V rail tops out near 50 mA, so no displays, radios, or SD cards powered straight off it. Third: that 2 KB RAM is the constraint everybody hits late, with symptoms like a sketch freezing mid-loop or printing gibberish after an hour of running (audit your String use first). Fourth: the R4 wears the same shape but runs a Renesas 32-bit chip, so shields that abuse timing tricks and registers behave differently, and advice from old tutorials does not always transfer. For learning, none of it matters. Pick the Uno, wire something, break it, read the error.
