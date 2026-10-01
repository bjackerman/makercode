---
name: "DHT22"
category: sensor
tagline: "The classic temp-humidity sensor. Slow, cheap, and everywhere. Know its limits before you build on it."
interfaces: [gpio]
voltage: "3.3-5V"
priceUSD: 5
specs:
  - k: "Sensor"
    v: "Temp + humidity"
  - k: "Temp accuracy"
    v: "±0.5 °C"
  - k: "Humidity accuracy"
    v: "±2-5 %RH"
  - k: "Temp range"
    v: "-40 to +80 °C"
  - k: "Read rate"
    v: "max 0.5 Hz (2 s between reads)"
  - k: "Signal"
    v: "single-wire custom protocol"
  - k: "Pull-up"
    v: "10 kΩ on data line"
pinout:
  - pin: "VCC"
    name: "Power"
    note: "3.3V or 5V"
  - pin: "DATA"
    name: "Data"
    note: "any GPIO + 10k pull-up"
  - pin: "NC"
    name: "Not connected"
    note: ""
  - pin: "GND"
    name: "Ground"
    note: ""
platforms: [esp32, arduino, pico]
order: 11
---

## What it is

The DHT22 (also sold as the AM2302) is the temperature and humidity sensor everybody buys first, and for room monitoring it is honestly fine: half a degree C on temperature, 2 to 5 percent on humidity, valid from -40 to +80 degrees C, at about five dollars on anything from 3.3 to 5V. The catch is everything else. It speaks a custom single-wire protocol instead of I2C, it refuses to update faster than once every 2 seconds, and cheap clones drift badly within a year of service. I still stock them, because for a porch thermometer or a garage sensor they are the right price. The moment a project needs real accuracy, faster readings, or pressure as well, I reach for a BME280 and never look back.

## How it talks

Wiring is simplicity itself: power, ground, and one data line to any GPIO. The data line needs a 10k pull-up resistor to VCC, and that part is non-negotiable (most 3-pin modules include one on board, bare 4-pin sensors do not, and the missing pull-up is the number one cause of DHT complaints online). The protocol is a pulse train where the sensor answers a start pulse with 40 bits of data, and the drivers for Arduino, ESP32, and Pico handle every bit of the timing, including the awkward 3.3V cases. What I plan around is the 2-second floor: the response is thermal, so the sensor cannot track fast changes even if you could poll it faster. Running at 3.3V keeps the data line logic levels matched on ESP32 builds. That is the entire interface.

## Gotchas

Clones lead the list. Discount DHT22s read fine for a few months and then stick, drift, or report the same value while the room changes, and you cannot tell a clone from the outside of the case. Second: wiring order on bare sensors is VCC, DATA, NC, GND, and the NC pin sits third, exactly where you would swear ground should be, so read the pinout before soldering (miswired NC pins account for a week of my early debugging). Third: long cable runs weaken the pull-up, and 4.7k works better than 10k past a meter or so, especially at 3.3V. Fourth: never poll faster than every 2 seconds, the sensor just answers with garbage and the library blames your wiring. When readings go NaN or stick, a bad clone and a missing pull-up are the first two suspects.
