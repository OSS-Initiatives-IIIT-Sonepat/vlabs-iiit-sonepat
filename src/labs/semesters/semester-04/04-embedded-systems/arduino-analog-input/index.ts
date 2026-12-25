import { benchLab } from "@/labs/experiments/bench-lab";
import { resistor, uno, voltmeter, wire } from "@/labs/experiments/bench-parts";
import { box, line, link, mark, sym } from "@/labs/schematics/draw";

const RAW = `// Prints the reading of A0, from 0 to 1023.
void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(analogRead(A0));
  delay(200);
}
`;
const VOLTS = `// Prints the reading of A0 and the voltage it stands for.
void setup() {
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(A0);
  float volts = reading * 5.0 / 1024;
  Serial.print(reading);
  Serial.print("  ");
  Serial.print(volts, 3);
  Serial.println(" V");
  delay(200);
}
`;

/* 5 · 10/20 = 2.5 V → 512; 5 · 4.7/14.7 = 1.599 V → 327.4 → 327 → 1.597 V;
   5 · 22/32 = 3.4375 V → 704. The meter's 10 MΩ costs less than one count. */
export const arduinoAnalogInputLab = benchLab({
  id: "arduino-analog-input",
  title: "Read an Analog Voltage with Arduino",
  description:
    "Make a known voltage with two resistors, read it with analogRead(), turn the reading back into volts and check it against a voltmeter.",
  tags: ["arduino", "ADC", "voltage divider", "analogRead", "resolution"],
  aim: "To measure a voltage with the Arduino's analog-to-digital converter, to convert the reading into volts, and to compare it with the voltage divider rule and with a voltmeter.",
  theory: [
    "A digital input knows only HIGH and LOW. Temperature, light and sound are not like that: a sensor gives a voltage that can be anywhere in between. The pins A0 to A5 lead to an **analog-to-digital converter** (ADC), which measures a voltage and gives a whole number.",
    "**From volts to counts.** The Uno's ADC has 10 bits, so it can tell $2^{10} = 1024$ levels apart, numbered 0 to 1023. It compares the input with the 5 V supply:",
    "$$\\text{reading} = \\frac{V_{in}}{5\\text{ V}} \\times 1024 \\quad \\text{(rounded down)}$$",
    "**From counts back to volts.** Turn the formula round. This is the line you will use with every sensor:",
    "$$\\boxed{V_{in} = \\text{reading} \\times \\frac{5\\text{ V}}{1024}}$$",
    "One count is the smallest step the ADC can see:",
    "$$\\frac{5\\text{ V}}{1024} = 4.88\\text{ mV}$$",
    "**A known voltage to measure.** Two resistors in series across 5 V carry the same current $I = 5/(R_1 + R_2)$. The voltage at the point between them is the drop on $R_2$:",
    "$$\\boxed{V_{A0} = 5\\text{ V} \\times \\frac{R_2}{R_1 + R_2}}$$",
    "**Example.** With $R_1 = R_2 = 10$ kΩ:",
    "$$V_{A0} = 5 \\times \\frac{10}{10 + 10} = 2.5\\text{ V}$$",
    "$$\\text{reading} = \\frac{2.5}{5} \\times 1024 = 512$$",
    "Many sensors work in exactly this way. A light sensor or a thermistor is a resistor that changes. Put it in place of $R_2$, and the voltage at A0 follows the light or the temperature.",
  ],
  apparatus: [
    ["Arduino Uno R3", "With its USB cable. Quantity: 1"],
    ["Breadboard", "Half size. Quantity: 1"],
    ["Resistors", "10 kΩ (2), 4.7 kΩ and 22 kΩ, 1/4 W"],
    ["Digital voltmeter", "0–20 V DC. Quantity: 1"],
    ["Jumper wires", "Quantity: 5"],
  ],
  drawing: {
    width: 420,
    height: 280,
    caption: "VA0 = 5 V · R2 / (R1 + R2)",
    elements: [
      box("uno", 90, 150, 100, "Arduino Uno", [], ["5V", "", "A0", "", "GND"]),
      link("w_r1", 160, 110, 160, 60, 250, 60, 250, 70),
      sym("resistor", "r1", 250, 100, 90, "R1", "10 kΩ"),
      line(250, 130, 250, 170),
      link("w_a0", 160, 150, 250, 150),
      sym("resistor", "r2", 250, 200, 90, "R2", "10 kΩ"),
      link("w_r2", 250, 230, 250, 245, 160, 245, 160, 190),
    ],
    swaps: [
      sym("resistor", "r2b", 250, 200, 90, "R2", "4.7 kΩ"),
      sym("resistor", "r2c", 250, 200, 90, "R2", "22 kΩ"),
      mark("voltmeter", "vm", 350, 200, "V"),
      line(350, 176, 350, 150, 250, 150),
      line(350, 224, 350, 245, 250, 245),
    ],
  },
  steps: [
    {
      label: "Build the divider.",
      body: "On the lower half, put R1 = 10 kΩ in row h from column 5 to column 8, and R2 = 10 kΩ in row g from column 8 to column 11. They meet in column 8. That is the point we will measure.",
      add: [uno, resistor("r1", 10000, "h5"), resistor("r2", 10000, "g8")],
      highlight: "r2",
      title: "Two Resistors in Series",
      caption: "They meet in column 8",
    },
    {
      label: "Give it 5 V and ground.",
      body: "The header on the front edge of the Uno has the power pins. Take 5V to the bottom + rail and GND to the bottom − rail. Then join column 5 to the + rail and column 11 to the − rail.",
      add: [
        wire("w_5v", "uno:5V", "b+1", "red"),
        wire("w_gnd", "uno:GND", "b-1", "black"),
        wire("w_r1", "r1.p1", "b+5", "red"),
        wire("w_r2", "r2.p2", "b-11", "black"),
      ],
      highlight: "w_5v",
      point: ["powerHeader"],
      title: "The Divider across 5 V",
      caption: "5 V on R1, ground on R2",
    },
    {
      label: "Connect the middle to A0.",
      body: "Take a yellow jumper from column 8 to A0. The ADC draws almost no current, so connecting it does not disturb the voltage of the divider.",
      add: [wire("w_a0", "j8", "uno:A0", "yellow")],
      highlight: "w_a0",
      point: ["analogHeader"],
      title: "A0 Reads the Middle",
      caption: "Expected: 2.5 V",
    },
    {
      label: "Read the raw number.",
      body: "Plug in the cable, press Play and open the Serial Monitor. It prints 511 or 512, right at the middle of 0 to 1023, as calculated:\n$$\\frac{2.5}{5} \\times 1024 = 512$$\nThe voltage sits exactly on the edge between two counts, so either number is correct.",
      set: { uno: { usb: true, sketch: RAW } },
      highlight: "uno",
      title: "Raw Reading at 2.5 V",
      caption: "Half of 1024",
      expect: { "uno.A0": [2.5, 0.003] },
    },
    {
      label: "Print volts, and check with a voltmeter.",
      body: "The sketch now does the conversion. Look at `5.0`: with the point it is a decimal number, so the result is one too. Written as `reading * 5 / 1024` it would be whole-number arithmetic, and it would print 2.\nThe voltmeter from A0 to ground reads 2.50 V. The two agree to within one count, 4.9 mV.",
      add: [voltmeter("vm", "V at A0", "f8", "b-20")],
      set: { uno: { sketch: VOLTS } },
      highlight: "vm",
      title: "Arduino against Voltmeter",
      caption: "Both show 2.50 V",
      expect: { vm: [2.5, 0.003] },
    },
    {
      label: "Replace R2 by 4.7 kΩ.",
      body: "A smaller R2 takes a smaller share of the 5 V. Work it out first, then look:\n$$V_{A0} = 5 \\times \\frac{4.7}{10 + 4.7} = 1.60\\text{ V}$$\n$$\\text{reading} = \\frac{1.599}{5} \\times 1024 = 327.4 \\rightarrow 327$$\nThe monitor prints 327 and 1.597 V. The ADC always rounds down, so its value is never above the true one.",
      drop: ["r2"],
      add: [resistor("r2b", 4700, "g8")],
      highlight: "r2b",
      title: "R2 = 4.7 kΩ",
      caption: "1.60 V gives 327 counts",
      prints: "327  1.597 V",
      expect: { vm: [1.599, 0.003] },
    },
    {
      label: "Replace R2 by 22 kΩ.",
      body: "A larger R2 takes a larger share:\n$$V_{A0} = 5 \\times \\frac{22}{10 + 22} = 3.44\\text{ V}$$\n$$\\text{reading} = \\frac{3.4375}{5} \\times 1024 = 704$$\nThe Arduino shows about 704 and 3.44 V. If R2 were a light sensor, you could now tell its resistance from the reading, and from that how bright the room is.",
      drop: ["r2b"],
      add: [resistor("r2c", 22000, "g8")],
      highlight: "r2c",
      title: "R2 = 22 kΩ",
      caption: "3.44 V gives 704 counts",
      expect: { vm: [3.437, 0.004] },
    },
  ],
  observations: {
    paragraphs: ["$R_1 = 10$ kΩ. One count is 4.88 mV."],
    table: {
      headers: ["R2", "Calculated", "Reading", "From the reading", "Voltmeter"],
      rows: [
        ["4.7 kΩ", "1.599 V", "327", "1.597 V", "1.60 V"],
        ["10 kΩ", "2.500 V", "511–512", "2.50 V", "2.50 V"],
        ["22 kΩ", "3.438 V", "703–704", "3.44 V", "3.44 V"],
      ],
    },
  },
  conclusion: [
    "`analogRead()` turns 0 to 5 V into 0 to 1023. Multiplying the reading by 5/1024 gives the voltage back, to within one step of 4.88 mV.",
    "The readings agree with the divider rule and with the voltmeter for all three resistors. A sensor in place of R2 is read in the same way.",
  ],
});
