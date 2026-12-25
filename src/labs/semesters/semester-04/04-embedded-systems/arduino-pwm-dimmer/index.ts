import { benchLab } from "@/labs/experiments/bench-lab";
import {
  knob,
  led,
  resistor,
  uno,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { box, line, mark, sym } from "@/labs/schematics/draw";

const FIXED = `// A quarter of full brightness on pin 9.
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  analogWrite(LED, 64);      // 0 = off, 255 = full
}
`;
const HALF = FIXED.replace("A quarter of full", "Half").replace(
  "LED, 64); ",
  "LED, 128);",
);
const KNOB = `// The knob on A0 sets the brightness of the LED on pin 9.
const int KNOB = A0;
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(KNOB);               // 0 to 1023
  int level = map(reading, 0, 1023, 0, 255);    // 0 to 255
  analogWrite(LED, level);
  Serial.print(reading);
  Serial.print(" -> ");
  Serial.println(level);
  delay(100);
}
`;
const FADE = `// The LED breathes: it brightens and dims by itself.
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int level = 0; level <= 255; level++) {
    analogWrite(LED, level);
    delay(4);
  }
  for (int level = 255; level >= 0; level--) {
    analogWrite(LED, level);
    delay(4);
  }
}
`;

/* Mean pin voltage: duty · 4.67 V with the LED as load (see arduino-blink). */
export const arduinoPwmDimmerLab = benchLab({
  id: "arduino-pwm-dimmer",
  title: "Dim an LED with PWM and a Knob",
  description:
    "Dim an LED with analogWrite() on pin 9, find the mean voltage of the PWM signal, and set the brightness with a potentiometer on A0.",
  tags: ["arduino", "PWM", "analogWrite", "duty cycle", "potentiometer", "map"],
  aim: "To dim an LED with pulse width modulation, to relate the duty cycle to the mean voltage, and to control the brightness with a potentiometer.",
  theory: [
    "A digital pin gives 0 V or 5 V and nothing in between. How can it make an LED half bright? By switching it on and off so fast that the eye sees only the average. This is **pulse width modulation**, PWM.",
    "Pin 9 repeats the same pulse 490 times a second, one every 2.04 ms. The part of each cycle in which the pin is HIGH is the **duty cycle** $D$:",
    "$$D = \\frac{t_{on}}{T}$$",
    "`analogWrite(pin, level)` sets it with a number from 0 to 255:",
    "$$\\boxed{D = \\frac{\\text{level}}{255}}$$",
    "**Mean voltage.** The pin is at $V_{HIGH}$ for a time $t_{on}$ and at 0 V for the rest of the cycle. The average over one cycle is:",
    "$$\\boxed{V_{mean} = \\frac{t_{on}}{T}\\,V_{HIGH} = D \\cdot V_{HIGH}}$$",
    "**Example.** For a level of 64 and an LED that pulls the pin down to $V_{HIGH} = 4.67$ V:",
    "$$D = \\frac{64}{255} = 0.251$$",
    "$$V_{mean} = 0.251 \\times 4.67 = 1.17\\text{ V}$$",
    "Only the pins marked ~ on the board can do this: 3, 5, 6, 9, 10 and 11. They have a hardware timer that makes the pulses while your sketch does other things.",
    "**From knob to brightness.** A potentiometer is a voltage divider with a sliding contact, so its middle pin gives 0 to 5 V as you turn it. `analogRead()` makes that 0 to 1023, but `analogWrite()` wants 0 to 255. `map()` converts one range into the other:",
    "$$\\text{level} = \\text{reading} \\times \\frac{255}{1023}$$",
  ],
  apparatus: [
    ["Arduino Uno R3", "With its USB cable. Quantity: 1"],
    ["Breadboard", "Half size. Quantity: 1"],
    ["LED", "Green, 5 mm. Quantity: 1"],
    ["Resistor", "220 Ω, 1/4 W. Quantity: 1"],
    ["Potentiometer", "10 kΩ, linear. Quantity: 1"],
    ["Digital voltmeter", "0–20 V DC. Quantity: 1"],
    ["Jumper wires", "Quantity: 8"],
  ],
  drawing: {
    width: 440,
    height: 310,
    caption: "Knob → A0 → sketch → PWM on pin 9 → LED",
    elements: [
      box(
        "uno",
        90,
        155,
        100,
        "Arduino Uno",
        [],
        ["D9", "GND3", "", "5V", "A0", "GND"],
      ),
      line(160, 105, 180, 105, 180, 65, 200, 65),
      sym("resistor", "r1", 230, 65, 0, "R1", "220 Ω"),
      line(260, 65, 290, 65),
      mark("led", "led1", 310, 65, "LED"),
      line(330, 65, 350, 65, 350, 125, 160, 125),
      line(160, 165, 350, 165, 350, 220, 330, 220),
      line(160, 185, 300, 185, 300, 190),
      sym("knob", "rv1", 300, 220, 0, "RV1", "10 kΩ"),
      line(270, 220, 180, 220, 180, 205, 160, 205),
    ],
    swaps: [
      mark("voltmeter", "vm", 400, 100, "V"),
      line(400, 76, 400, 40, 180, 40, 180, 65),
      line(400, 124, 400, 140, 350, 140, 350, 125),
    ],
  },
  steps: [
    {
      label: "Build the LED circuit on pin 9.",
      body: "Put the 220 Ω resistor in row b from column 5 to column 8, and the LED in row c with its long leg in column 8 and its short leg in column 9. Wire pin 9 to column 5, and column 9 to the top − rail. The rail goes to the Uno's GND.\nLook for the small ~ printed beside the 9: this pin can do PWM.",
      add: [
        uno,
        resistor("r1", 220, "b5"),
        led("led1", "green", "c8"),
        wire("w_sig", "uno:D9", "a5", "orange"),
        wire("w_k", "led1.cathode", "-9", "black"),
        wire("w_gnd", "uno:GND3", "-2", "black"),
      ],
      highlight: "led1",
      title: "LED on a PWM Pin",
      caption: "Pin 9 → R1 → LED → GND",
    },
    {
      label: "Run at a quarter.",
      body: "Upload the sketch and press Play. The LED glows, but clearly dimmer than full. The voltmeter shows the mean voltage on pin 9:\n$$V_{mean} = \\frac{64}{255} \\times 4.7 = 1.2\\text{ V}$$\nThe pin is never really at 1.2 V. It is at about 4.7 V for a quarter of the time and at 0 V for the rest, and the meter is too slow to see it.",
      set: { uno: { usb: true, sketch: FIXED } },
      add: [voltmeter("vm", "mean V of pin 9", "a5", "-15")],
      highlight: "vm",
      title: "analogWrite(9, 64)",
      caption: "Duty cycle 25 %",
      run: 0.6,
      expect: { vm: [1.18, 0.05], led1: [0.25, 0.05] },
    },
    {
      label: "Run at a half.",
      body: "With a level of 128 the pin is HIGH for half of each cycle, and the mean voltage doubles:\n$$V_{mean} = \\frac{128}{255} \\times 4.7 = 2.36\\text{ V}$$\nTry other levels yourself. Try pin 8 as well: change the 9 to an 8 in the sketch and move nothing. The LED stays dark, because the wire is still on pin 9.",
      set: { uno: { sketch: HALF } },
      highlight: "led1",
      title: "analogWrite(9, 128)",
      caption: "Duty cycle 50 %",
      run: 0.6,
      expect: { vm: [2.36, 0.07], led1: [0.5, 0.07] },
    },
    {
      label: "Add the knob.",
      body: "Stop, and put the potentiometer on the lower half with its legs in columns 14, 16 and 18. One end goes to the − rail, the other to the + rail, and the middle leg to A0. Feed the bottom rails from the Uno's 5V and GND.\nThe middle leg now gives a voltage between 0 V and 5 V, set by the position of the knob.",
      drop: ["vm"],
      add: [
        knob("rv1", 10000, "h14"),
        wire("w_5v", "uno:5V", "b+1", "red"),
        wire("w_gnd2", "uno:GND", "b-1", "black"),
        wire("w_ccw", "j14", "b-14", "black"),
        wire("w_cw", "j18", "b+18", "red"),
        wire("w_a0", "j16", "uno:A0", "yellow"),
      ],
      highlight: "rv1",
      title: "A Potentiometer on A0",
      caption: "Its middle leg gives 0 to 5 V",
    },
    {
      label: "Turn the knob.",
      body: "Upload the new sketch, press Play and move the slider of the potentiometer. The LED follows it smoothly, and the Serial Monitor shows both numbers. With the knob in the middle:\n$$511 \\times \\frac{255}{1023} = 127.4 \\rightarrow 127$$\n`map()` works with whole numbers and drops the rest, so it gives 127.",
      set: { uno: { sketch: KNOB }, rv1: { position: 0.5 } },
      highlight: "rv1",
      title: "Knob to Brightness",
      caption: "0–1023 becomes 0–255",
      run: 0.5,
      prints: "511 -> 127",
      expect: { led1: [0.5, 0.07] },
    },
    {
      label: "Let the LED breathe.",
      body: "This sketch needs no knob. A `for` loop raises the level from 0 to 255, 4 ms for each step, and a second one lowers it again. One breath takes:\n$$2 \\times 256 \\times 4\\text{ ms} = 2.05\\text{ s}$$\nChange the 4 to 1 for a nervous flicker, or to 15 for a slow, calm glow.",
      set: { uno: { sketch: FADE } },
      highlight: "led1",
      title: "Fading with a for Loop",
      caption: "256 levels up, 256 levels down",
      run: 1.03,
      expect: { led1: [0.98, 0.05] },
    },
  ],
  observations: {
    paragraphs: [
      "The mean voltage is measured on pin 9 with the LED connected.",
    ],
    table: {
      headers: ["Level", "Duty cycle", "Mean voltage", "Brightness"],
      rows: [
        ["0", "0 %", "0 V", "Off"],
        ["64", "25 %", "1.2 V", "A quarter"],
        ["128", "50 %", "2.4 V", "Half"],
        ["255", "100 %", "4.7 V", "Full"],
      ],
    },
  },
  conclusion: [
    "PWM dims an LED by switching it 490 times a second. The mean voltage and the brightness are proportional to the duty cycle, level/255.",
    "The knob, the ADC, `map()` and `analogWrite()` together make a complete control system: a sensor goes in, a program decides, and an output follows.",
  ],
});
