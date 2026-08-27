# Reader demographics feedback protocol

Each demo reads the book intro + the first chapter and answers
questions as if they were going to buy the book. The goal is to find
where the writing assumes too much, where it talks down, and where
it fails to answer the question the reader actually has.

## Demo: "Total beginner, never used a multimeter"

This person has heard about Arduino. They have never soldered. They
do not own a multimeter. They are considering the book because a
friend recommended it.

Questions to answer:

1. Do I understand what I need to buy before I start? Is the parts
   list specific enough (with prices and where to buy)?
2. Do I trust that the book will not assume I already know things I
   do not? Does the intro signal "I wrote this for you"?
3. Does the intro tell me what I will be able to build at the end?
4. Do I know if my computer is good enough? Do I know what software
   to install?
5. Does the writing make me feel like the author understands I am
   scared of breaking something?
6. What is the one thing in the intro that made me put the book
   back down?

## Demo: "Hobbyist with 2 years of Arduino, never tried ESP32"

This person has built Arduino projects (sensors, displays, robots).
They have never touched an ESP32 specifically. They are considering
the book because the ESP32 has Wi-Fi and they want to learn that.

Questions to answer:

1. Does the intro tell me why the ESP32 vs sticking with Arduino?
2. Do I see something in the chapter map that I will actually want
   to build (not just "introduction to GPIO" filler)?
3. Does the writing assume I know how to install Arduino libraries
   and add board URLs? If yes, can I skip ahead?
4. Does the book cover OTA updates? (This is the #1 ESP32
   advantage.)
5. Does the book cover MQTT? (The #1 ESP32 use case for people who
   already do Arduino.)
6. What is the one thing in the chapter map that makes me NOT buy
   this book? (Usually: too much beginner content, or too little
   advanced content.)

## Demo: "Teacher assigning this to a high school class"

This person is a teacher. They have a budget of $50 per student.
They are picking a textbook for a 12-week intro to embedded systems
class. They are looking at this book alongside Adafruit's and
SparkFun's.

Questions to answer:

1. Can I see the chapter list in advance? Are chapters independent
   enough that I can skip ones that don't fit the curriculum?
2. Does the writing explain things the way I would explain them, or
   does it skip the WHY in favor of the HOW?
3. Are there exercises? Lab projects? "What to build next"
   suggestions count.
4. Does the book cover at least 2 platforms (not just ESP32)?
5. Does the book mention safety (lithium batteries, mains voltage,
   ESD) anywhere?
6. Is the price reasonable for a textbook? (Under $30 is good.
   Over $50 is hard to justify for a course supplement.)

## Demo: "Experienced embedded engineer, evaluating for a product"

This person is shipping a commercial IoT product. They are
considering buying the book to onboard a new hire. They are also
evaluating whether the book has any patterns they themselves can
borrow.

Questions to answer:

1. Does the book cover production concerns? (Secure boot, OTA
   signing, watchdogs, error handling, OTA rollback.)
2. Does the book give library recommendations, or just dump API
   references?
3. Does the code use modern patterns (async, RAII equivalents,
   watchdogging) or just bare-loop sketches?
4. Does the book cover the parts that are actually hard? (TLS,
   power management, BLE pairing, OTA, watchdog tuning.) The easy
   stuff (GPIO, I2C) is documented elsewhere.
5. Does the writing talk down to me, or does it assume I can
   handle "register-level" or "implementation detail" content?
6. Does the book have anything I would not have already learned
   from Espressif's official docs?

## Demo: "Non-technical professional, buying as a gift"

This person has a friend or family member who is into electronics.
They want to buy a book. They do not know the difference between
ESP32 and Arduino. They are looking at the cover, the price, and
the description.

Questions to answer:

1. Does the cover or hero image tell me what kind of stuff this
   book is about? (LEDs blinking, sensors, robots?)
2. Does the description make me sound smart if I give this as a
   gift?
3. Is the price in the right range for a gift? (Under $30 is
   safe. $30-50 is fine for a "real" hobbyist. Over $50 is
   specialist territory.)
4. Does the description mention the platforms / tools the
   recipient needs to already have, or does it sound like the book
   comes with everything?
5. Does the writing make me feel like this author knows what they
   are talking about, or does it sound like a content-farm
   rehash?

## Output format

For each demo, return:

```
DEMO: <name>
QUESTIONS: 6 answers
WOULD_BUY: yes|no|maybe
TOP CONCERN: <the one thing that would make me not buy>
TOP WIN: <the one thing that would make me buy>
```

Be honest. "yes" or "maybe" with no concerns is not useful. If you
cannot find a concern, the book intro is too short to evaluate.