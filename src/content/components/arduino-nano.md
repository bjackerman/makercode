---
name: "Arduino Nano"
category: board
tagline: "A Uno shrunk to breadboard size. Same chip, same 5V logic, half the bench space."
interfaces: [gpio, i2c, spi, uart]
voltage: "5V"
priceUSD: 8
specs:
  - k: "Board"
    v: "Arduino Nano (ATmega328P)"
  - k: "Form"
    v: "breadboard Uno, same MCU/power specs"
  - k: "USB"
    v: "Mini-B (classic) / micro / USB-C ( clones)"
  - k: "Logic"
    v: "5V"
  - k: "Note"
    v: "Nano 33 series = different SAMD/nRF MCU"
pinout:
  - pin: "A4/A5"
    name: "I2C"
    note: ""
  - pin: "D10-13"
    name: "SPI"
    note: ""
  - pin: "D0/D1"
    name: "UART"
    note: ""
  - pin: "5V"
    name: "Power rail"
    note: ""
platforms: [arduino]
order: 3
---

## What it is

The Arduino Nano is the Uno shrunk down to breadboard size, and it keeps everything that matters: the same ATmega328P, the same 5V logic, the same 32 KB of flash. The pins land in two rows of header that straddle the center channel of a breadboard, which makes this the board I grab when the Uno's footprint gets in the way of the circuit around it. The classic Nano talks over Mini-B USB, clones come with micro-USB or USB-C, and they all behave the same once the driver sorts out the USB bridge. One warning worth writing down: the Nano 33 series is a completely different animal (SAMD or nRF silicon, 3.3V logic, a whole different support story). When someone says Nano, check which one they mean before ordering parts.

## How it talks

Every interface the Uno has, the Nano has, on shuffled pins. I2C rides A4 (SDA) and A5 (SCL), same assignment as the big board. SPI sits on D10 through D13. D0 and D1 are the hardware UART, shared with the USB bridge, so any serial peripheral attached there fights the upload traffic. The clean move on a 328P is SoftwareSerial on two other pins for a GPS module or a Bluetooth brick, If a project outgrows the pin count, the honest move is usually an ESP32, not a bigger AVR; the Nano earns its keep exactly where an Uno physically will not fit. Logic is 5V everywhere, which is convenient for old sensors and annoying for 3.3V displays (level shift those, or read the datasheet twice first). Power it from USB, or feed the 5V pin directly, but never both at once, because the two sources argue over the rail.

## Gotchas

The clone situation is the first gotcha. Cheap Nanos use a CH340 USB chip, and the driver install trips up more beginners than any wiring problem ever will (Windows almost always wants the separate CH340 driver package). Second: many raw clone boards ship with the old 328P bootloader, which stalls uploads until you pick the old bootloader option in the Arduino IDE's Tools menu. Third: because it is a 328P, the Nano inherits the Uno's tiny 2 KB of RAM, and String-heavy sketches crash in confusing ways. Fourth: A6 and A7 are analog input only, they cannot drive an LED or a relay like the other pins. None of these are dealbreakers, they are just what I check when somebody says their Nano uploads fine and does nothing else.
