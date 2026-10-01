---
name: "Raspberry Pi 5"
category: board
tagline: "A real Linux box with GPIO. Fast enough to run dashboards, vision, and everything else."
interfaces: [gpio, i2c, spi, uart, usb, wifi, bluetooth]
voltage: "5V"
priceUSD: 80
specs:
  - k: "Board"
    v: "Raspberry Pi 5"
  - k: "CPU"
    v: "Cortex-A76 quad 2.4 GHz"
  - k: "RAM"
    v: "4/8/16 GB LPDDR4X"
  - k: "GPIO"
    v: "40-pin header, 3.3V logic"
  - k: "PCIe"
    v: "FPC connector - NVMe hats"
  - k: "Power"
    v: "5V 5 A USB-C PD"
  - k: "Camera"
    v: "2x MIPI CSI (4-lane capable)"
pinout:
  - pin: "GPIO 2/3"
    name: "I2C1 SDA/SCL"
    note: "also boot EEPROM"
  - pin: "GPIO 9/10/11"
    name: "SPI0 MISO/MOSI/SCLK"
    note: ""
  - pin: "GPIO 14/15"
    name: "UART0 TX/RX"
    note: "debug console"
  - pin: "5V pins 2/4"
    name: "Power in"
    note: ""
  - pin: "3V3 pin 1"
    name: "3.3V rail"
    note: "max 300 mA total extra"
platforms: [raspberry-pi]
order: 4
---

## What it is

The Pi 5 is the board I reach for when a project outgrows a microcontroller and needs a real operating system, real storage, and real compute. Quad Cortex-A76 cores at 2.4 GHz and up to 16 GB of RAM will run a desktop, a media server, or a small self-hosted stack without complaint, and the price sits around 80 dollars depending on RAM. Two MIPI camera connectors (4-lane capable) and a PCIe FPC connector for NVMe hats are the upgrades that actually matter over older boards, and power is 5 V at up to 5 A over USB-C PD. It idles at a few watts, so it runs 24/7 as a little server, which is how most of mine live. It is overkill for blinking an LED and exactly right for everything that outgrows a Pico.

## How it talks

The 40-pin GPIO header keeps the familiar layout at 3.3 V logic, so hats and tutorials from older Pis carry over. GPIO 2 and 3 are the I2C1 pins (also used by the boot EEPROM, so be gentle with them), GPIO 9 through 11 make up SPI0, and GPIO 14 and 15 drive the UART0 serial console, which is how you debug a headless board. On the software side it is just Linux: I2C and SPI appear as devices once you enable them in raspi-config, and Python talks to them through the usual libraries. The 5 V pins on the header feed accessories from the main supply, while the 3.3 V rail is budgeted for roughly 300 mA of extras, so plan anything hungrier elsewhere.

## Gotchas

The 3.3 V rail is the thing people overload: 300 mA total for everything beyond the board is not generous, and a hungry sensor array brown-outs in ways that look like software bugs. Use the 5 V pins for anything with its own regulator. The official power story is 5 V at 5 A over USB-C PD, and chargers that negotiate less cause silent throttling and random reboots under load, which is the classic Pi 5 complaint and the proper supply fixes it. GPIO 2 and 3 double as boot EEPROM pins, so holding one low at power-on changes boot behavior in confusing ways. The PCIe FPC ribbon is delicate too; seat it fully and do not fold it sharply, because marginal seating shows up as random device drops.
