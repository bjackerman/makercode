---
name: "Raspberry Pi Pico W"
category: board
tagline: "The Pico with WiFi and BLE added. Same GPIO, one wireless chip doing the work."
interfaces: [gpio, i2c, spi, uart, wifi]
voltage: "3.3V"
priceUSD: 7
specs:
  - k: "Board"
    v: "Raspberry Pi Pico W (RP2040 + Infineon CYW43439)"
  - k: "CPU"
    v: "Dual M0+ 133 MHz"
  - k: "RAM"
    v: "264 KB"
  - k: "WiFi"
    v: "2.4 GHz 802.11n + BLE 5.2 (late fw)"
  - k: "LED"
    v: "LED is on the CYW43439 - GPIO 25 controls wireless chip LED"
  - k: "PIO"
    v: "8 state machines (2 blocks)"
pinout:
  - pin: "same 40-pin as Pico"
    name: "GPIO"
    note: "3.3V logic"
  - pin: "GP2/GP3"
    name: "I2C1 SDA/SCL"
    note: ""
  - pin: "VSYS"
    name: "Power in"
    note: ""
  - pin: "3V3(OUT)"
    name: "Reference rail out"
    note: "for sensors"
platforms: [pico]
order: 6
---

## What it is

The Pico W is the board I reach for when a project needs to phone home. It is the classic Pico hardware (RP2040, two M0+ cores at 133 MHz, 264 KB of RAM, about $7) with a WiFi radio bolted on: the Infineon CYW43439, doing 802.11n on the 2.4 GHz band. Everything else is the Pico you already know, same 40-pin footprint, same breadboard habits, so wiring from an older build carries over without changes. Bluetooth 5.2 support arrived in later firmware, so keep the SDK or MicroPython build current if BLE is on your list. The underrated part is PIO: eight state machines across two blocks that can synthesize protocols the silicon never shipped with, which is why oddball buses and long LED strings behave so well on this board. For seven dollars it covers a surprising share of what people buy an ESP32 for.

## How it talks

Day to day, the wiring habits carry straight over from a plain Pico: GPIO, I2C, SPI, and UART, all at 3.3V logic, pins in the same places. My standard sensor hookup is GP2 and GP3 for I2C1 SDA and SCL, with the sensors fed from 3V3(OUT) so the reference rail stays honest under load. In project boxes I feed VSYS, which tolerates a range of input voltages (a battery pack or a 5V brick both land fine). The talking difference is WiFi: there is no AT modem to babysit, the CYW43439 hangs off the RP2040 internally, and in MicroPython or the C SDK you set the SSID and password the way you would on any computer. I have run this exact board as a small web server, as an MQTT client posting sensor data on a one-minute cadence, and as a plain TCP endpoint. None of it needed special hardware beyond the board itself.

## Gotchas

The onboard LED is the gotcha that bites everyone. On the Pico W that LED hangs off the wireless chip, so the classic blinky that wiggles GPIO 25 as a bare pin twiddles a pin that is not there (GPIO 25 is still the right number, but the request routes through the CYW43439 instead). Memory is the next squeeze: the network stack eats out of the same 264 KB your code uses, so size buffers with WiFi running, not against demo sketch numbers. The 40-pin edge is 3.3V end to end, and 5V on a GPIO kills the RP2040 without drama or second chances. Mounting matters too: the antenna is an on-board trace, so burying the board inside a metal enclosure cuts range to nearly nothing, and that failure will look like a software bug when it is sheet metal.
