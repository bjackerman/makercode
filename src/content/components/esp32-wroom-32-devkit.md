---
name: "ESP32 DevKit (WROOM-32)"
category: board
tagline: "The default ESP32 board. Dual core, WiFi, BLE, and a pinout that fits everything."
interfaces: [gpio, i2c, spi, uart, wifi, bluetooth]
voltage: "3.3V"
priceUSD: 8
specs:
  - k: "Board"
    v: "ESP32-WROOM-32 devkit (30 or 38 pin)"
  - k: "CPU"
    v: "Dual-core Xtensa LX6 240 MHz"
  - k: "RAM"
    v: "520 KB SRAM (PSRAM on WROVER)"
  - k: "Flash"
    v: "4 MB typical"
  - k: "WiFi"
    v: "802.11 b/g/n 2.4 GHz"
  - k: "Bluetooth"
    v: "BT 4.2 BR/EDR + BLE"
  - k: "Logic"
    v: "3.3V ONLY on GPIO"
  - k: "ADC"
    v: "2x 12-bit SAR (noisy, nonlinear - ADS1115 for precision)"
  - k: "USB"
    v: "CP2102 or CH340 bridge"
pinout:
  - pin: "GPIO 21/22"
    name: "I2C SDA/SCL"
    note: "default pins"
  - pin: "GPIO 23/19/18/5"
    name: "VSPI MOSI/MISO/SCK/CS"
    note: ""
  - pin: "GPIO 16/17"
    name: "UART2 RX/TX"
    note: ""
  - pin: "GPIO 34-39"
    name: "input-only pins"
    note: "no pull-ups"
  - pin: "EN / BOOT"
    name: "strapping"
    note: "hold BOOT during upload"
platforms: [esp32]
order: 1
---

## What it is

The ESP32 DevKit is the board this whole parts list orbits, and at about eight dollars it is absurd how much machine it is: two Xtensa LX6 cores at 240 MHz, 520 KB of SRAM, 4 MB of flash, WiFi on 2.4 GHz b/g/n, and Bluetooth 4.2 classic plus BLE. For the price of an Uno I get a board that runs a web server, drives a display, and ships data to a broker all at once. The 30-pin and 38-pin variants carry the same WROOM-32 module underneath, differing only in how many pins they expose. Every GPIO is 3.3V logic, no exceptions and no arguing with the board about it. The built-in 12-bit ADC exists but it is noisy and nonlinear, so anything needing real precision goes through an ADS1115 instead. This is the default board in my bench drawer.

## How it talks

Every interface rides the GPIO matrix. I2C defaults to GPIO 21 (SDA) and 22 (SCL), SPI defaults to the VSPI group on GPIO 23, 19, 18, and 5, and UART2 lands on 16 and 17. The USB side is a serial bridge (a CP2102 on good boards, a CH340 on cheap ones), so first setup is one driver install and nothing else. GPIO 34 through 39 are input-only with no internal pull-ups, which matters the moment a button circuit leans on one. Uploads use the strapping pins: hold BOOT during reset if the serial port refuses to open, though the auto-reset circuit on most devkits handles it. Arduino, PlatformIO, MicroPython, and ESP-IDF all target it, and code mostly ports between them unchanged.

## Gotchas

First: 3.3V logic means a 5V echo line or a swapped power wire kills pins with zero ceremony (an HC-SR04 needs a divider on its echo, no exceptions ever). Second: the ADC gives you 12 bits and about 8 believable, wandering with WiFi traffic, so treat it as an indicator, not an instrument. Third: GPIO 34 to 39 are input-only, and pins 6 through 11 connect to the flash chip and are off limits. Fourth: the missing CP2102/CH340 driver on a fresh Windows machine blocks more first projects than any hardware fault. Fifth: boot loops with garbage on the serial line usually trace to a strapping pin (GPIO 0, 2, 12, or 15) held by a peripheral at reset, so wire those to things that idle high, or nowhere.
