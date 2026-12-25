import { benchLab } from "@/labs/experiments/bench-lab";
import { led, resistor, uno, wire } from "@/labs/experiments/bench-parts";
import { box, line, mark, sym } from "@/labs/schematics/draw";
import { type ComponentInstance, type LedColor } from "@/labs/types";

const LAMP_TEST = `// All three lamps on, to test the wiring.
const int RED = 10;
const int YELLOW = 9;
const int GREEN = 8;

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  digitalWrite(RED, HIGH);
  digitalWrite(YELLOW, HIGH);
  digitalWrite(GREEN, HIGH);
}

void loop() {
}
`;
const LIGHTS = `// A traffic light: red, red and yellow, green, yellow.
const int RED = 10;
const int YELLOW = 9;
const int GREEN = 8;

// Shows one state and holds it for the given time.
void show(bool red, bool yellow, bool green, int ms) {
  digitalWrite(RED, red);
  digitalWrite(YELLOW, yellow);
  digitalWrite(GREEN, green);
  delay(ms);
}

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
}

void loop() {
  show(1, 0, 0, 3000);   // stop
  show(1, 1, 0, 1000);   // get ready
  show(0, 0, 1, 3000);   // go
  show(0, 1, 0, 1000);   // stop if you can
}
`;

/** 220 Ω and an LED from pin `pin` to the top − rail, from column `col` on. */
const lamp = (
  name: LedColor,
  pin: string,
  col: number,
): ComponentInstance[] => [
  resistor(`r_${name}`, 220, `b${col}`),
  led(`led_${name}`, name, `c${col + 3}`),
  wire(`w_${name}`, `uno:${pin}`, `a${col}`, name),
  wire(`k_${name}`, `led_${name}.cathode`, `-${col + 4}`, "black"),
];
const drawn = (name: string, label: string, y: number) => [
  line(160, y, 200, y),
  sym("resistor", `r_${name}`, 230, y, 0, "", "220 Ω"),
  line(260, y, 290, y),
  mark("led", `led_${name}`, 310, y, label),
  line(330, y, 370, y),
];

export const arduinoTrafficLightLab = benchLab({
  id: "arduino-traffic-light",
  title: "Traffic Light with Arduino",
  description:
    "Drive three LEDs as a traffic light. Plan the sequence as a table of states and write one function that shows any of them.",
  tags: ["arduino", "LED", "state machine", "function", "sequence"],
  aim: "To control several outputs together, to plan a sequence as a table of states, and to write a function so that each state takes a single line.",
  theory: [
    "A traffic light repeats the same four pictures for ever. Each picture is a **state**: which lamps are on, and for how long. Writing the states down as a table first makes the program almost write itself:",
    "**1. Stop:** red, 3 s\n**2. Get ready:** red and yellow, 1 s\n**3. Go:** green, 3 s\n**4. Stop if you can:** yellow, 1 s",
    "The time for one full round is the sum of all four:",
    "$$\\boxed{T = 3 + 1 + 3 + 1 = 8\\text{ s}}$$",
    "**One function instead of sixteen lines.** Every state needs the same work: set three pins, then wait. Written out four times that is sixteen lines, and a mistake hides easily. A function does the work once, and the values that differ are passed to it:",
    "```\nshow(1, 1, 0, 1000);\n```",
    "This line means red on, yellow on, green off, for 1000 ms. The program now looks just like the table.",
    "**Current for three LEDs.** Each LED has its own 220 Ω resistor, so each takes its own current, as in the blink experiment:",
    "$$I \\approx \\frac{5 - 1.8}{220 + 25} = 13\\text{ mA}$$",
    "All three together take about 40 mA. Each pin stays far below its limit of 40 mA, and the whole chip below its limit of 200 mA. Never share one resistor between LEDs of different colours: the one with the lowest forward voltage would take nearly all the current.",
  ],
  apparatus: [
    ["Arduino Uno R3", "With its USB cable. Quantity: 1"],
    ["Breadboard", "Half size. Quantity: 1"],
    ["LEDs", "Red, yellow and green, 5 mm. One of each"],
    ["Resistors", "220 Ω, 1/4 W. Quantity: 3"],
    ["Jumper wires", "Quantity: 7"],
  ],
  drawing: {
    width: 420,
    height: 270,
    caption: "Each lamp has its own pin and its own resistor",
    elements: [
      box(
        "uno",
        90,
        135,
        100,
        "Arduino Uno",
        [],
        ["D10", "", "D9", "", "D8", "", "GND3"],
      ),
      ...drawn("red", "Red", 75),
      ...drawn("yellow", "Yellow", 115),
      ...drawn("green", "Green", 155),
      line(370, 75, 370, 195, 160, 195),
    ],
  },
  steps: [
    {
      label: "Build the red lamp.",
      body: "Put a 220 Ω resistor in row b from column 5 to column 8, and the red LED in row c with its long leg in column 8. Wire pin 10 to column 5, and column 9 to the top − rail. Join the rail to the Uno's GND.\nThis is the blink circuit again. The other two lamps are copies of it.",
      add: [
        uno,
        ...lamp("red", "D10", 5),
        wire("w_gnd", "uno:GND3", "-1", "black"),
      ],
      highlight: "led_red",
      title: "Red Lamp on Pin 10",
      caption: "The same circuit as for blinking",
    },
    {
      label: "Add yellow and green.",
      body: "Build the yellow lamp from column 12 on pin 9, and the green lamp from column 19 on pin 8. All three cathodes go to the same − rail, so they share one ground.",
      add: [...lamp("yellow", "D9", 12), ...lamp("green", "D8", 19)],
      highlight: "led_yellow",
      title: "Three Lamps, Three Pins",
      caption: "Pins 10, 9 and 8, one common ground",
    },
    {
      label: "Test the lamps.",
      body: "Before you write the real program, test the wiring. This sketch switches everything on. All three LEDs must light.\nIf one stays dark on a real board, the LED is usually the wrong way round, or a leg sits one column off. Finding that now is much easier than later.",
      set: { uno: { usb: true, sketch: LAMP_TEST } },
      highlight: "uno",
      title: "Lamp Test",
      caption: "All three must light",
      lit: "red yellow green",
    },
    {
      label: "Run the traffic light: stop.",
      body: "Upload the real sketch and press Play. Compare `loop()` with the table in the theory: one line for each state. The light starts with red for 3 seconds.",
      set: { uno: { sketch: LIGHTS } },
      highlight: "led_red",
      title: "State 1: Stop",
      caption: "0 to 3 s",
      run: 1,
      lit: "red",
    },
    {
      label: "Get ready.",
      body: "After 3 seconds yellow joins red for one second. The marker beside the sketch stays on the `delay(ms)` line inside `show()` all the time: the program is always waiting in the same place, only with different values.",
      highlight: "led_yellow",
      title: "State 2: Get Ready",
      caption: "3 to 4 s",
      run: 3.5,
      lit: "red yellow",
    },
    {
      label: "Go.",
      body: "Red and yellow go off, and green comes on for 3 seconds. The three `digitalWrite()` lines run one after the other, but they take only about 12 µs together, so all lamps seem to change at the same moment.",
      highlight: "led_green",
      title: "State 3: Go",
      caption: "4 to 7 s",
      run: 5,
      lit: "green",
    },
    {
      label: "And yellow again.",
      body: "Yellow alone for one second, and then `loop()` starts again with red. One round takes 8 seconds.\nMake it your own: let green blink three times before yellow, as in many countries. You need only a few more `show()` lines.",
      highlight: "led_yellow",
      title: "State 4: Stop If You Can",
      caption: "7 to 8 s, then from the start",
      run: 7.5,
      lit: "yellow",
    },
  ],
  observations: {
    paragraphs: ["One round takes 8 s. 1 means that the lamp is on."],
    table: {
      headers: ["State", "Red", "Yellow", "Green", "Time"],
      rows: [
        ["Stop", "1", "0", "0", "3 s"],
        ["Get ready", "1", "1", "0", "1 s"],
        ["Go", "0", "0", "1", "3 s"],
        ["Stop if you can", "0", "1", "0", "1 s"],
      ],
    },
  },
  conclusion: [
    "A sequence is easiest to program when it is first written as a table of states. A function then turns every row of the table into one line of code.",
    "Each LED needs its own pin and its own resistor. All of them share the ground.",
  ],
});
