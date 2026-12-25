import { benchLab } from "@/labs/experiments/bench-lab";
import {
  button,
  lampOn,
  resistor,
  uno,
  wire,
} from "@/labs/experiments/bench-parts";
import {
  box,
  gnd,
  lampAt,
  line,
  link,
  mark,
  sym,
} from "@/labs/schematics/draw";

const PINS = `const int RED = 8, YELLOW = 9, GREEN = 10;   // outputs
`;
const ONE = `${PINS}
void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  digitalWrite(RED, HIGH);      // 5 V: on
  digitalWrite(YELLOW, LOW);    // 0 V: off
  digitalWrite(GREEN, LOW);
}

void loop() {
}
`;
const CHASE = `// One LED after the other, 200 ms each.
const int LEDS[] = {8, 9, 10};

void setup() {
  for (int i = 0; i < 3; i++) {
    pinMode(LEDS[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(LEDS[i], HIGH);
    delay(200);
    digitalWrite(LEDS[i], LOW);
  }
}
`;
const READ = `// Prints the two buttons: 1 = pressed.
const int S1 = 2, S2 = 3;

void setup() {
  pinMode(S1, INPUT);           // the pull-downs are on the board
  pinMode(S2, INPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.print(digitalRead(S1));
  Serial.print(" ");
  Serial.println(digitalRead(S2));
  delay(200);
}
`;
const LINK = `${PINS}const int S1 = 2, S2 = 3;                    // inputs

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(S1, INPUT);
  pinMode(S2, INPUT);
}

void loop() {
  bool one = digitalRead(S1);
  bool two = digitalRead(S2);
  digitalWrite(RED, one);
  digitalWrite(YELLOW, two);
  digitalWrite(GREEN, one && two);
}
`;

/** Button `n` from the 5 V line to its pin, with the pull-down below the pin's line. */
const buttonAt = (n: 1 | 2, y: number) => [
  link(`w_b${n}`, 170, y, 230, y),
  line(230, y, 260, y),
  mark("pushbutton", `btn${n}`, 290, y, `S${n}`),
  link(`w_b${n}v`, 320, y, 440, y),
  sym("resistor", `r_pd${n}`, 230, y + 40, 90, "", "10 kΩ"),
  line(230, y, 230, y + 10),
  gnd(230, y + 70),
];

export const gpioInterfacingLab = benchLab({
  id: "gpio-interfacing",
  title: "GPIO Interfacing with LEDs and Switches",
  description:
    "Use the pins of a microcontroller both ways: outputs that light three LEDs, inputs that read two push-buttons, and a sketch that links them.",
  tags: [
    "gpio",
    "microcontroller",
    "arduino",
    "led",
    "switch",
    "pull-down",
    "logic levels",
  ],
  aim: "To drive LEDs from the output pins of a microcontroller, to read push-buttons with its input pins, and to let the inputs control the outputs.",
  theory: [
    "**GPIO** means general purpose input/output. Such a pin has no fixed job: the program makes it an output or an input with `pinMode()`.",
    "**As an output** the pin is a small switch. `digitalWrite(pin, HIGH)` joins it to 5 V and LOW joins it to ground. The switch has a small resistance, so the pin gives a little less than 5 V when current flows.",
    "An LED must have a series resistor. With 330 Ω and an LED of about 2 V:",
    "$$I = \\frac{5\\text{ V} - 2\\text{ V}}{330\\;\\Omega} \\approx 9\\text{ mA}$$",
    "This is safe. One pin of the Uno may give 20 mA, and all pins together 200 mA. Without the resistor the LED or the pin would burn out.",
    "**As an input** the pin only measures. It draws almost no current, so a pin with nothing connected **floats**: it picks up noise and reads 0 or 1 by chance.",
    "A **pull-down resistor** cures this. It joins the pin to ground through 10 kΩ. With the button open the pin is at 0 V. Pressing the button joins it to 5 V, and the resistor then carries only",
    "$$I = \\frac{5\\text{ V}}{10\\text{ k}\\Omega} = 0.5\\text{ mA}$$",
    "So with a pull-down, pressed is HIGH:",
    "$$\\boxed{\\text{released} = 0, \\quad \\text{pressed} = 1}$$",
    "With a pull-**up** resistor and a button to ground it is the other way round.",
  ],
  apparatus: [
    ["Arduino Uno R3", "With its USB cable. Quantity: 1"],
    ["LEDs", "Red, yellow and green. Quantity: 3"],
    ["Resistors", "330 Ω for the LEDs. Quantity: 3"],
    ["Push-buttons", "Tactile, 4 legs. Quantity: 2"],
    ["Resistors", "10 kΩ, pull-downs for the buttons. Quantity: 2"],
    ["Breadboard and wires", "Half size. Quantity: 1"],
  ],
  drawing: {
    width: 480,
    height: 460,
    caption: "Three outputs and two inputs with pull-downs",
    elements: [
      box(
        "uno",
        100,
        210,
        100,
        "Arduino Uno",
        [...Array<string>(14).fill(""), "5V"],
        ["D8", "", "D9", "", "D10", "", "", "D2", "", "", "", "", "D3"],
      ),
      ...(
        [
          ["red", 70],
          ["yellow", 110],
          ["green", 150],
        ] as const
      ).flatMap(([name, y]) => [
        line(170, y, 230, y),
        ...lampAt(name, 230, y, ""),
      ]),
      ...buttonAt(1, 210),
      ...buttonAt(2, 310),
      link("w_5v", 30, 350, 30, 415, 440, 415, 440, 210),
    ],
  },
  steps: [
    {
      label: "Connect three LEDs.",
      body: "Give each LED its own 330 Ω resistor: red to pin 8, yellow to pin 9, green to pin 10. The cathodes go to the top − rail, and the rail goes to the Uno's GND. Without that common ground no current could flow back.",
      add: [
        uno,
        ...lampOn("red", "uno:D8", 2, "red"),
        ...lampOn("yellow", "uno:D9", 8, "yellow"),
        ...lampOn("green", "uno:D10", 14, "green"),
        wire("w_gnd", "uno:GND", "-1", "black"),
      ],
      highlight: "led_red",
      title: "Three Output Channels",
      caption: "Pin, 330 Ω, LED, ground",
    },
    {
      label: "Write to the outputs.",
      body: "Plug in the cable and press Play. The sketch makes the three pins outputs and sets only pin 8 HIGH. The red LED is on.\nClick the Uno to read its pins. Pin 8 gives about 4.77 V, not quite 5 V: the pin has a small resistance of its own, and the LED current flows through it.",
      set: { uno: { usb: true, sketch: ONE } },
      highlight: "led_red",
      title: "Pin 8 HIGH, Pins 9 and 10 LOW",
      caption: "Only the red LED is on",
      lit: "red",
      expect: { "uno.D8": 4.77, "uno.D9": [0, 0.05] },
    },
    {
      label: "Let the light run.",
      body: "This sketch keeps the three pin numbers in a list and goes through it in a `for` loop. Each LED is on for 200 ms, so one round takes\n$$3 \\times 200\\text{ ms} = 0.6\\text{ s}$$\nA fourth LED would need only one more number in the list, and a 4 instead of the 3.",
      set: { uno: { sketch: CHASE } },
      highlight: "led_yellow",
      title: "A Running Light",
      caption: "Red, yellow, green, 200 ms each",
      run: 0.3,
      lit: "yellow",
    },
    {
      label: "Add two push-buttons.",
      body: "Set the buttons across the centre gap: S1 with its legs in columns 20 and 22, S2 in columns 24 and 26. Join columns 22 and 26 to the top + rail, which gets 5 V from the Uno. Column 20 goes to pin 2 and column 24 to pin 3.",
      add: [
        button("btn1", 20),
        button("btn2", 24),
        wire("w_5v", "uno:5V", "+1", "red"),
        wire("w_b1v", "a22", "+22", "red"),
        wire("w_b2v", "a26", "+26", "red"),
        wire("w_b1", "uno:D2", "a20", "blue"),
        wire("w_b2", "uno:D3", "a24", "purple"),
      ],
      highlight: "btn1",
      title: "Buttons from +5 V to the Pins",
      caption: "Released, pins 2 and 3 would float",
    },
    {
      label: "Add the pull-downs.",
      body: "In the lower half, put a 10 kΩ resistor from column 17 to column 20 and another from column 21 to column 24. Join columns 17 and 21 to the bottom − rail, and that rail to the top − rail at the right end. Now each input is held at 0 V while its button is open.",
      add: [
        resistor("r_pd1", 10000, "i17"),
        resistor("r_pd2", 10000, "h21"),
        wire("w_pd1", "r_pd1.p1", "b-17", "black"),
        wire("w_pd2", "r_pd2.p1", "b-21", "black"),
        wire("w_gnd2", "-28", "b-28", "black"),
      ],
      highlight: "r_pd1",
      title: "10 kΩ Pull-Downs",
      caption: "Released = 0 V, pressed = 5 V",
    },
    {
      label: "Read the buttons.",
      body: "This sketch prints both inputs five times a second. Press Play and open the Serial Monitor. With both buttons released it prints **0 0**.",
      set: { uno: { sketch: READ } },
      highlight: "btn1",
      title: "Both Released",
      caption: "digitalRead gives 0 and 0",
      prints: "0 0",
      expect: { "uno.D2": [0, 0.02], "uno.D3": [0, 0.02] },
    },
    {
      label: "Press S1.",
      body: "Hold S1 down on the bench. Pin 2 is now joined to 5 V, and the lines change to **1 0**. Let go, and they are 0 0 again.",
      hand: { btn1: { pressed: true } },
      highlight: "btn1",
      title: "S1 Pressed",
      caption: "Pin 2 is at 5 V",
      prints: "1 0",
      expect: { "uno.D2": [5, 0.05], "uno.D3": [0, 0.02] },
    },
    {
      label: "Let the inputs control the outputs.",
      body: "The last sketch reads the two inputs and writes the three outputs, thousands of times a second. S1 lights red, S2 lights yellow, and green needs both: `one && two` is an AND gate made of software.\nHold S2: only yellow lights.",
      set: { uno: { sketch: LINK } },
      hand: { btn2: { pressed: true } },
      highlight: "btn2",
      title: "Inputs to Outputs",
      caption: "Red = S1, yellow = S2, green = S1 AND S2",
      lit: "yellow",
    },
    {
      label: "Press both.",
      body: "Hold both buttons and all three LEDs are on. To change the logic you need no new wire: replace `&&` by `||`, press Upload, and green lights with either button.",
      hand: { btn1: { pressed: true }, btn2: { pressed: true } },
      highlight: "led_green",
      title: "Both Pressed",
      caption: "1 AND 1 = 1: green is on",
      lit: "red yellow green",
    },
  ],
  observations: {
    paragraphs: ["With the last sketch:"],
    table: {
      headers: ["S1", "S2", "Pin 2", "Pin 3", "Red", "Yellow", "Green"],
      rows: [
        ["Released", "Released", "0 V", "0 V", "Off", "Off", "Off"],
        ["Pressed", "Released", "5 V", "0 V", "On", "Off", "Off"],
        ["Released", "Pressed", "0 V", "5 V", "Off", "On", "Off"],
        ["Pressed", "Pressed", "5 V", "5 V", "On", "On", "On"],
      ],
    },
  },
  conclusion: [
    "One kind of pin did both jobs. As outputs, three pins drove LEDs through 330 Ω resistors. As inputs, two pins read push-buttons, and the 10 kΩ pull-downs kept them at 0 V while the buttons were open.",
    "The link between inputs and outputs is only in the sketch. That is why a microcontroller can replace a board full of gates.",
  ],
});
