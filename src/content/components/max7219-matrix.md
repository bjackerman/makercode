---
name: "MAX7219 matrix"
category: display
tagline: "Chained 8x8 LED matrices over three wires. Scrolling signs and status walls."
interfaces: [spi, gpio]
voltage: "5V"
priceUSD: 5
specs:
  - k: "Display"
    v: "8x8 LED matrix (4-in-1 modules: 32x8)"
  - k: "Driver"
    v: "MAX7219"
  - k: "Interface"
    v: "chainable SPI-like 3-wire (DIN/CS/CLK)"
  - k: "Current"
    v: "up to 330 mA all segments - power from 5V"
  - k: "Library"
    v: "LedControl, MD_Parola, MD_MAX72XX"
  - k: "Gotcha"
    v: "module ships 54 kΩ current resistor - fine for 1 module, dim"
pinout:
  - pin: "VCC"
    name: "Power"
    note: "5V"
  - pin: "GND"
    name: "Ground"
    note: ""
  - pin: "DIN"
    name: "Data in"
    note: "from MOSI"
  - pin: "CS"
    name: "Load/CS"
    note: ""
  - pin: "CLK"
    name: "Clock"
    note: ""
  - pin: "DOUT"
    name: "Data out"
    note: "chain to next module"
platforms: [esp32, arduino]
order: 33
---

## What it is

The MAX7219 matrix is the display I reach for when a project needs to say something with lights instead of a serial console. The driver chip handles an 8x8 grid of LEDs, and the common modules stack four of them into a 32x8 panel, which is enough for scrolling text, simple animations, or a status wall. It is bright, it runs on 5 V, and it costs about 5 dollars. The driver multiplexes everything internally, so the microcontroller does not have to refresh rows to keep the display alive; send an update and the chip holds it while your code does other things. I have used these for clock faces, weather glyphs, and the scoreboard for the workshop air-quality readout. It is not pretty like an OLED, but at 5 dollars a panel it does not have to be; it sells the data, not the design.

## How it talks

A chainable SPI-like three-wire interface: DIN, CS, and CLK. Data enters one module, and DOUT passes along whatever the next module should get, so four-in-one panels are just a daisy chain and the libraries treat the whole strip as one long display. On the software side, LedControl is the simple option for hand-placed frames, MD_Parola does scrolling text without you writing an animation loop, and MD_MAX72XX gives raw buffer control. Power it from a proper 5 V supply, because with every segment lit a panel can pull up to 330 mA, which is beyond what a GPIO pin or a weak regulator should feed. Beyond that, driving it is just writing bytes to registers, with no protocol drama to fight. Brightness lives in a register too, so intensity ends up as one line of code instead of a hardware change.

## Gotchas

The modules ship with a 54 kilohm current-set resistor on board, which is fine for a single module and too conservative once you stack four panels and want real brightness. Swapping that resistor is the standard fix, and it is the first thing to check when a display looks washed out. Power the panel from 5 V, not the 3.3 V rail, and keep grounds common with the microcontroller. If a panel shows garbage after you modify the chain, the usual cause is reversed module orientation, since every board in a four-pack faces its own way. And mind the wiring direction: DIN in, DOUT out. Plug a cable backwards and that panel stays dark while everything downstream of it goes haywire. Finally, scrolling code that runs too fast looks like a flicker problem when it is really a frame-rate problem, so slow the update loop before blaming the panel.
