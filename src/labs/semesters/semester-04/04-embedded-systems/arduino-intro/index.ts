import { benchLab } from "@/labs/experiments/bench-lab";
import { supply, uno, voltmeter, wire } from "@/labs/experiments/bench-parts";
import { box, line, mark, sym } from "@/labs/schematics/draw";

const FIRST = `// Blinks the light L and reports each round to the PC.
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
  Serial.println("setup: runs once");
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
  Serial.println("loop: one more round");
}
`;

export const arduinoIntroLab = benchLab({
  id: "arduino-intro",
  title: "Introduction to Arduino",
  description:
    "A guided tour of the Arduino Uno R3: what each part does, how power gets in, what the chip and crystal do, what each pin is for, and how a sketch runs.",
  tags: ["arduino", "introduction", "microcontroller", "ATmega328P"],
  aim: "To find the main parts of an Arduino Uno and say what each one does, to measure its supply voltages, and to run a first sketch.",
  theory: [
    "An Arduino is a small board built around a **microcontroller**: a complete little computer in one chip, which runs a single program for as long as it has power. There is no screen, no keyboard and no operating system. It is made to sense and control things: read a button, measure a temperature, switch a motor.",
    "The Arduino Uno R3 uses the ATmega328P. Everything else on the board helps this chip with one of three jobs:",
    "**1. Power.** The USB socket or the barrel jack brings electricity in, and a regulator makes a steady 5 V from it.",
    "**2. Running the program.** The chip stores your program and carries it out. A 16 MHz crystal gives it a steady beat.",
    "**3. Talking to the world.** Digital pins switch between 0 V and 5 V, analog pins measure a voltage, and power pins supply the parts you add.",
    "A program for an Arduino is called a **sketch**, and it always has two functions. `setup()` runs once, when the board starts, and prepares the pins. `loop()` runs after it, again and again, until the power goes off:",
    "```\nvoid setup() {\n  pinMode(13, OUTPUT);     // once\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);  // again and again\n  delay(1000);\n  digitalWrite(13, LOW);\n  delay(1000);\n}\n```",
    "The procedure walks round the board one part at a time. An arrow points at each part while the text explains it.",
  ],
  apparatus: [
    ["Arduino Uno R3", "ATmega328P, 14 digital and 6 analog pins"],
    ["USB cable, type A to type B", "Connects the Uno to the PC"],
    ["DC power supply", "9 V. Quantity: 1"],
    ["Digital voltmeters", "0–20 V DC. Quantity: 2"],
    ["Breadboard and jumper wires", "For the measurements"],
  ],
  drawing: {
    width: 440,
    height: 290,
    caption: "The supply pins of the Uno",
    elements: [
      box(
        "uno",
        110,
        150,
        100,
        "Arduino Uno",
        [],
        ["VIN", "GND3", "", "5V", "3V3", "GND"],
      ),
      line(180, 160, 350, 160, 350, 190),
      mark("voltmeter", "vm5", 350, 214, "V"),
      line(180, 180, 260, 180, 260, 190),
      mark("voltmeter", "vm33", 260, 214, "V"),
      line(180, 200, 200, 200, 200, 255, 260, 255, 350, 255, 350, 238),
      line(260, 238, 260, 255),
      line(180, 100, 200, 100, 200, 60, 350, 60),
      sym("vsource", "bat", 350, 90, 0, "", "9 V"),
      line(350, 120, 180, 120),
    ],
  },
  steps: [
    {
      label: "The whole board.",
      body: "This is an Arduino Uno R3, about the size of a bank card. The long black chip in the middle runs your program. The black sockets along both edges are the pins, where you plug in wires. The two metal and plastic boxes on the left bring in power.\nDrag to turn the bench and scroll to come closer. We will go round the parts one by one.",
      add: [uno],
      highlight: "uno",
      title: "Arduino Uno R3",
      caption: "One chip, and the parts that help it",
    },
    {
      label: "The USB socket: power and data.",
      body: "The USB cable is now plugged in. It does three jobs at once:\n**Power:** it gives the board 5 V.\n**Upload:** it carries your sketch from the PC into the chip.\n**Serial link:** it carries text both ways while the sketch runs. `Serial.println()` sends a line to the PC.",
      set: { uno: { usb: true } },
      highlight: "uno",
      point: ["usb"],
      title: "Powered from USB",
      caption: "5 V, uploads and serial data",
    },
    {
      label: "The brain: ATmega328P.",
      body: "This chip is the microcontroller. It has three kinds of memory:\n**Flash, 32 KB:** holds your sketch. It keeps it without power, so the board starts by itself next time.\n**RAM, 2 KB:** holds the variables while the sketch runs. It is empty after every restart.\n**EEPROM, 1 KB:** for a few values that must survive a power cut, such as settings.",
      set: { uno: { sketch: FIRST } },
      highlight: "uno",
      point: ["chip"],
      title: "ATmega328P",
      caption: "32 KB flash, 2 KB RAM, 1 KB EEPROM",
    },
    {
      label: "The heartbeat: a 16 MHz crystal.",
      body: "The silver can holds a quartz crystal that vibrates 16 million times a second. Each beat lasts\n$$t = \\frac{1}{16\\text{ MHz}} = 62.5\\text{ ns}$$\nand most instructions of the chip take one or two beats. `delay(1000)` counts these beats as well, so a second in your sketch really is close to a second.",
      highlight: "uno",
      point: ["crystal"],
      title: "16 MHz Clock",
      caption: "One beat every 62.5 ns",
    },
    {
      label: "The reset button.",
      body: "Pressing it starts the sketch again from the first line of `setup()`. Nothing is erased: the sketch stays in the flash memory.\nTry it. Press Play, open the Serial Monitor, and wait for a few lines. Then press Reset board: the line “setup: runs once” appears again.",
      highlight: "uno",
      point: ["resetButton"],
      title: "RESET",
      caption: "Starts again from setup()",
      run: 0.2,
      prints: "setup: runs once",
    },
    {
      label: "The small lights.",
      body: "**ON** (green) lights as soon as the board has power. If it is dark, look at the cable first.\n**L** is wired to digital pin 13, so a sketch can blink it without a single extra part. It is blinking now if the sketch runs.\n**TX and RX** flicker when data passes between the chip and the PC.",
      highlight: "uno",
      point: ["powerLed", "pinLed", "serialLeds"],
      title: "ON, L, TX and RX",
      caption: "L follows pin 13",
      run: 0.5,
      expect: { "uno.D13": [5, 0.01] },
    },
    {
      label: "Digital pins 0 to 13.",
      body: "Each of these pins is either an output, which your sketch sets to 0 V (LOW) or 5 V (HIGH), or an input, which it reads. `pinMode()` decides which.\nPins with a ~ (3, 5, 6, 9, 10, 11) can also give PWM, a fast switching that acts like a voltage in between.\nLeave pins 0 and 1 free: the USB link uses them. And keep each pin below 20 mA; above 40 mA it is damaged.",
      highlight: "uno",
      point: ["digitalHeader"],
      title: "Digital Pins",
      caption: "LOW = 0 V, HIGH = 5 V",
    },
    {
      label: "Analog pins A0 to A5.",
      body: "These six pins measure a voltage. The chip's analog-to-digital converter turns 0 to 5 V into a whole number from 0 to 1023:\n$$\\text{reading} = \\frac{V}{5\\text{ V}} \\times 1024$$\nA sensor whose voltage changes, such as a light sensor or a knob, goes here, and `analogRead(A0)` gives the number.",
      highlight: "uno",
      point: ["analogHeader"],
      title: "Analog Pins",
      caption: "0–5 V becomes 0–1023",
    },
    {
      label: "Power pins: measure 5V and 3V3.",
      body: "This header supplies the parts you build. Two voltmeters now measure its outputs: **5V** gives 5.00 V and **3V3** gives 3.30 V, for sensors that cannot stand 5 V.\n**GND** is the zero that every voltage is measured from. Each circuit you build must be joined to it, or its signals mean nothing to the Uno.",
      add: [
        wire("w_gnd", "uno:GND", "b-1", "black"),
        wire("w_5v", "uno:5V", "j8", "red"),
        wire("w_3v3", "uno:3V3", "j14", "orange"),
        voltmeter("vm5", "5V pin", "g8", "b-8"),
        voltmeter("vm33", "3V3 pin", "g14", "b-14"),
      ],
      highlight: "vm5",
      point: ["powerHeader"],
      title: "Supply Pins",
      caption: "5.00 V and 3.30 V against GND",
      expect: { vm5: 5, vm33: 3.3 },
    },
    {
      label: "Without a PC: jack, VIN and regulator.",
      body: "The USB cable is unplugged. A 9 V supply feeds the pin VIN, which is the same line as the barrel jack. The board runs on, and the 5V pin still shows 5.00 V. The **regulator** does this: it takes 7 to 12 V and lets only 5 V through.\nThe rest becomes heat. With 50 mA flowing:\n$$P = (V_{IN} - 5)\\, I = (9 - 5) \\times 0.05 = 0.2\\text{ W}$$\nThat is why 12 V is the upper limit: the higher the input, the hotter the regulator.",
      add: [
        supply("bat", "9 V supply", "+2", "-2"),
        wire("w_vin", "uno:VIN", "+1", "red"),
        wire("w_gnd3", "uno:GND3", "-1", "black"),
      ],
      set: { uno: { usb: false }, bat: { voltage: 9 } },
      highlight: "bat",
      point: ["powerJack", "regulator"],
      title: "9 V on VIN, USB Unplugged",
      caption: "The regulator still gives 5 V",
      expect: { vm5: 5, vm33: 3.3 },
    },
    {
      label: "Capacitors and the ICSP header.",
      body: "The two silver cans are capacitors. They store a little charge and give it back when a load switches on, so the 5 V does not dip and restart the chip.\nThe small block of 2 × 3 pins is ICSP. A special programmer can write to the chip through it directly. You will not need it for ordinary sketches.",
      highlight: "uno",
      point: ["capacitors", "icsp"],
      title: "Smoothing and ICSP",
      caption: "They work quietly in the background",
    },
    {
      label: "Watch a sketch run.",
      body: "Press Play and follow the blue marker beside the sketch. It passes through `setup()` once and then goes round in `loop()`. The Serial Monitor shows the same: one line from `setup()`, then a new line from `loop()` every 2 seconds.\n$$T = 1000\\text{ ms} + 1000\\text{ ms} = 2\\text{ s}$$\nNow change something: make both delays 200, press Upload, and watch L.",
      highlight: "uno",
      point: ["pinLed"],
      title: "setup() Once, loop() for Ever",
      caption: "One round takes 2 s",
      run: 2.3,
      prints: "loop: one more round",
    },
  ],
  observations: {
    paragraphs: [
      "The Arduino Uno R3 from above, with the parts of the tour labelled. Find each one and say what it does before you look it up.",
      "**Measured:** the 5V pin gives 5.00 V and the 3V3 pin 3.30 V, both from USB and from 9 V on VIN.",
    ],
    figure: { board: "arduino-uno" },
  },
  conclusion: [
    "The Uno is one chip with helpers: the USB socket and the regulator give it 5 V, the crystal gives it a beat, and the pins connect it to your circuit.",
    "`setup()` prepares the pins once and `loop()` does the work for ever. The next experiments use this to blink an LED, read a button, measure a voltage, dim a lamp and run a traffic light.",
  ],
});
