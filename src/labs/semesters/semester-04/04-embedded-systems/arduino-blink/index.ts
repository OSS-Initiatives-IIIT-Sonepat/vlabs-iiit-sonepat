import { benchLab } from "@/labs/experiments/bench-lab";
import {
  led,
  resistor,
  uno,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { box, line, link, mark, sym } from "@/labs/schematics/draw";

const BLINK = `// Blinks the LED on pin 13 once a second.
const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}
`;
const FAST = BLINK.replace("once a second", "five times a second").replaceAll(
  "delay(500)",
  "delay(100)",
);
const STEADY = `// Holds pin 13 HIGH, so that the current can be measured.
const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
  digitalWrite(LED, HIGH);
}

void loop() {
}
`;

/* Red LED: 1.81 V at 13 mA. I = (5 − 1.81) / (220 + 25) = 13.0 mA. */
export const arduinoBlinkLab = benchLab({
  id: "arduino-blink",
  title: "Blink an LED with Arduino",
  description:
    "Drive an LED from digital pin 13 of an Arduino Uno. Upload a sketch that switches the pin, watch the LED follow it, and measure the current.",
  tags: ["arduino", "digital output", "LED", "digitalWrite", "delay"],
  aim: "To switch an LED on and off from an Arduino sketch, to choose its series resistor by calculation, and to check the current with a voltmeter.",
  theory: [
    "A digital pin set as an OUTPUT is a switch that your program controls. `digitalWrite(13, HIGH)` connects pin 13 to 5 V inside the chip, and `digitalWrite(13, LOW)` connects it to 0 V. An LED wired from the pin to ground therefore lights when the pin is HIGH and goes dark when it is LOW.",
    "**Why the resistor is needed.** An LED does not limit its own current. Once its forward voltage $V_F$ is reached, a tiny rise in voltage gives a huge rise in current. The resistor takes up the rest of the 5 V, and so it decides the current.",
    "**Working out the current.** The pin, the resistor and the LED are in series, so their voltages add up to 5 V:",
    "$$5\\text{ V} = V_R + V_F$$",
    "The resistor obeys Ohm's law, $V_R = I R$. Put that in and solve for $I$:",
    "$$\\boxed{I = \\frac{5\\text{ V} - V_F}{R}}$$",
    "A red LED drops about $V_F = 1.8$ V. With $R = 220\\ \\Omega$:",
    "$$I = \\frac{5 - 1.8}{220} = 14.5\\text{ mA}$$",
    "**Is that safe?** One pin may give 20 mA in normal use and is damaged above 40 mA. 14.5 mA is fine. Without the resistor only the pin's own 25 Ω would be left, and the current would be far beyond the limit.",
    "**How the sketch runs.** `setup()` runs once after power-up and makes pin 13 an output. `loop()` then runs again and again. `delay(500)` waits 500 ms, so the LED is on for half a second and off for half a second:",
    "$$T = 500\\text{ ms} + 500\\text{ ms} = 1\\text{ s}, \\qquad f = \\frac{1}{T} = 1\\text{ Hz}$$",
  ],
  apparatus: [
    ["Arduino Uno R3", "With its USB cable. Quantity: 1"],
    ["Breadboard", "Half size. Quantity: 1"],
    ["LED", "Red, 5 mm. Quantity: 1"],
    ["Resistor", "220 Ω, 1/4 W. Quantity: 1"],
    ["Digital voltmeter", "0–20 V DC. Quantity: 1"],
    ["Jumper wires", "Quantity: 3"],
  ],
  drawing: {
    width: 420,
    height: 240,
    caption: "Pin 13 → resistor → LED → ground",
    elements: [
      box("uno", 90, 125, 100, "Arduino Uno", [], ["D13", "", "", "GND3"]),
      link("w_sig", 160, 95, 200, 95),
      sym("resistor", "r1", 230, 95, 0, "R1", "220 Ω"),
      line(260, 95, 300, 95),
      mark("led", "led1", 320, 95, "LED"),
      link("w_k", 340, 95, 370, 95, 370, 155, 160, 155),
    ],
    swaps: [
      mark("voltmeter", "vm", 230, 40, "V", 90),
      line(206, 40, 190, 40, 190, 95),
      line(254, 40, 272, 40, 272, 95),
    ],
  },
  steps: [
    {
      label: "Look at the board.",
      body: "The Arduino Uno stands beside the breadboard. The long header along its back edge has the digital pins. Find 13, and the GND pin right next to it: this experiment uses only these two.\nThe USB cable is not plugged in yet. Always build the circuit first and power it last, so that a wrong wire does no harm while you work.",
      add: [uno],
      highlight: "uno",
      point: ["digitalHeader"],
      title: "Arduino Uno",
      caption: "Pin 13 and the GND beside it",
    },
    {
      label: "Insert the 220 Ω resistor.",
      body: "Push the resistor (red, red, brown) into row b, from column 5 to column 8. The five holes of a column half are joined under the board, so everything you plug into column 5 touches the first leg, and everything in column 8 touches the second.\nA resistor works either way round.",
      add: [resistor("r1", 220, "b5")],
      highlight: "r1",
      title: "The Series Resistor",
      caption: "R1 = 220 Ω sets the current",
    },
    {
      label: "Insert the LED.",
      body: "An LED conducts in one direction only. Put the long leg (anode, +) in column 8, row c, so that it meets the resistor. The short leg (cathode, −) goes in column 9.\nIf it is turned round nothing breaks, but it will never light.",
      add: [led("led1", "red", "c8")],
      highlight: "led1",
      title: "The LED after the Resistor",
      caption: "Anode towards the resistor",
    },
    {
      label: "Wire pin 13 to the resistor.",
      body: "Take an orange jumper from pin 13 to column 5, row a. Column 5 also holds the first leg of the resistor, so the pin now feeds the resistor.",
      add: [wire("w_sig", "uno:D13", "a5", "orange")],
      highlight: "w_sig",
      title: "Pin 13 Feeds the Resistor",
      caption: "The return path is still open",
    },
    {
      label: "Close the circuit to ground.",
      body: "Current needs a way back. Take a black jumper from the Uno's GND to the top − rail, and another from the LED's cathode (column 9) to the same rail.\nFollow the loop with your finger: pin 13, resistor, LED, − rail, GND. This closed loop is the whole circuit.",
      add: [
        wire("w_gnd", "uno:GND3", "-2", "black"),
        wire("w_k", "led1.cathode", "-9", "black"),
      ],
      highlight: "w_k",
      title: "The Closed Loop",
      caption: "Pin 13 → R1 → LED → GND",
    },
    {
      label: "Plug in the USB cable and upload the sketch.",
      body: "The cable gives the board 5 V and carries the sketch from the PC. The green ON light comes on. The sketch is in the card below; press Play to run it.\nThe red LED lights for half a second, goes out for half a second, and so on. The small light marked L on the board is wired to the same pin 13, so it blinks in step.",
      set: { uno: { usb: true, sketch: BLINK } },
      highlight: "led1",
      title: "Pin 13 HIGH: LED On",
      caption: "First half second of each cycle",
      run: 0.25,
      lit: "led1",
    },
    {
      label: "Watch the dark half.",
      body: "Keep it running and follow the blue marker in the line numbers: it shows where the program is. It rests on line 10 while the LED is on, and on line 12 while it is off.\nDuring `delay()` the chip does nothing else at all. That is fine here, and it matters later, when a sketch must also read a button.",
      highlight: "led1",
      title: "Pin 13 LOW: LED Off",
      caption: "Both ends of the loop are at 0 V",
      run: 0.75,
      lit: "",
    },
    {
      label: "Blink faster.",
      body: "Both delays are now 100 ms, so one cycle takes 200 ms and the LED blinks 5 times a second:\n$$f = \\frac{1}{0.1 + 0.1} = 5\\text{ Hz}$$\nChange the numbers yourself and press Upload. Try 1000 and 100 for a slow flash. Below about 10 ms each the eye can no longer follow, and the LED just looks dimmer.",
      set: { uno: { sketch: FAST } },
      highlight: "uno",
      title: "delay(100): 5 Hz",
      caption: "T = 100 ms + 100 ms",
      run: 0.25,
      lit: "led1",
    },
    {
      label: "Measure the current.",
      body: "This sketch holds pin 13 HIGH. A voltmeter across R1 reads 2.86 V, and Ohm's law turns that into the current:\n$$\\boxed{I = \\frac{V_R}{R} = \\frac{2.86}{220} = 13.0\\text{ mA}}$$\nThis is a little less than the 14.5 mA we calculated. The switch inside the pin is not perfect; it adds about 25 Ω of its own, so the pin gives 4.67 V instead of 5 V.",
      add: [voltmeter("vm", "V across R1", "a5", "a8")],
      set: { uno: { sketch: STEADY } },
      highlight: "vm",
      title: "Voltage across R1",
      caption: "2.86 V / 220 Ω = 13.0 mA",
      expect: { vm: 2.86, "uno.D13": [4.67, 0.02] },
    },
  ],
  observations: {
    paragraphs: [
      "$R_1 = 220\\ \\Omega$, red LED. The current is $I = V_R / R_1$.",
    ],
    table: {
      headers: ["Pin 13", "Pin voltage", "Voltage on R1", "Current", "LED"],
      rows: [
        ["HIGH", "4.67 V", "2.86 V", "13.0 mA", "On"],
        ["LOW", "0 V", "0 V", "0 mA", "Off"],
      ],
    },
  },
  conclusion: [
    "The sketch switches pin 13 between 5 V and 0 V, and the LED follows it. The two `delay()` values set how long it stays on and off.",
    "The series resistor sets the current. The measured 13.0 mA agrees with $(5 - V_F)/R$ once the pin's own 25 Ω is counted, and it is well below the 40 mA limit of a pin.",
  ],
});
