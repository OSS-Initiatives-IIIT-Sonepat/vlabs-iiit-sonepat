import { benchLab } from "@/labs/experiments/bench-lab";
import {
  resistor,
  supply,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, link, mark, sym } from "@/labs/schematics/draw";

/*
 * Rx = 10 MΩ, RA = 10 kΩ, RB = 100 Ω: balance at RC = Rx·RB/RA = 100 kΩ.
 * Leakage 2 × 20 MΩ across Rx: 8 MΩ, balance at 80 kΩ.
 */
export const megohmBridgeLab = benchLab({
  id: "megohm-bridge",
  title: "High Resistance by Megohm Bridge",
  description:
    "Measure 10 MΩ with a DC bridge. Surface leakage makes it read 8 MΩ, and a guard wire puts it right again.",
  tags: [
    "megohm bridge",
    "high resistance",
    "guard",
    "leakage current",
    "insulation resistance",
  ],
  aim: "To measure a resistance of several megohms with a megohm bridge, and to show how a guard terminal removes the error due to surface leakage.",
  theory: [
    "The megohm bridge is a Wheatstone bridge for resistances above 1 MΩ. The unknown $R_x$ and the resistor $R_C$ form one side, the ratio arms $R_A$ and $R_B$ the other. At balance $$\\boxed{R_x = R_C\\,\\frac{R_A}{R_B}}$$ A large ratio $R_A/R_B$ lets an ordinary resistor $R_C$ balance a very high one.",
    "The currents are tiny. A high voltage (500 V in commercial instruments, 30 V here) and a detector with a high input resistance are needed.",
    "Moisture and dirt on the surface of the sample form a second path from one terminal to the other. This leakage resistance is in parallel with $R_x$ and makes the reading too low.",
    "A guard ring around the sample cuts the leakage path into two parts. The ring is connected to the joint of $R_A$ and $R_B$. The first part of the leakage is then across $R_A$, which is so small that it does not matter. The second part is across the detector, which has no voltage across it at balance, so no current flows there.",
  ],
  apparatus: [
    ["DC power supply", "30 V. Quantity: 1"],
    ["Resistance under test", "About 10 MΩ, with a guard ring. Quantity: 1"],
    ["Ratio arms", "10 kΩ and 100 Ω, ±0.1%"],
    ["Decade resistance box", "To 1 MΩ, for RC. Quantity: 1"],
    ["Detector", "DC millivoltmeter, 10 MΩ input. Quantity: 1"],
    ["Breadboard and wires", "The leakage is drawn as two resistors of 20 MΩ"],
  ],
  drawing: {
    width: 500,
    height: 380,
    caption: "Rx = RC·RA / RB",
    elements: [
      sym("vsource", "psu", 40, 180, 0, "", ""),
      line(40, 150, 40, 60, 400, 60),
      line(40, 210, 40, 300, 400, 300),
      gnd(300, 300),
      sym("resistor", "rx", 200, 120, 90, "Rx", "10 MΩ"),
      line(200, 60, 200, 90),
      line(200, 150, 200, 210),
      sym("resistor", "rc1", 200, 240, 90, "RC", "100 kΩ"),
      line(200, 270, 200, 300),
      sym("resistor", "ra", 400, 120, 90, "RA", "10 kΩ"),
      line(400, 60, 400, 90),
      line(400, 150, 400, 210),
      sym("resistor", "rb", 400, 240, 90, "RB", "100 Ω"),
      line(400, 270, 400, 300),
      line(200, 180, 276, 180),
      mark("voltmeter", "det", 300, 180, "Detector", -90),
      line(324, 180, 400, 180),
      link("k1", 200, 60, 130, 60),
      sym("resistor", "k1", 130, 90, 90, "k1", "20 MΩ"),
      sym("resistor", "k2", 130, 150, 90, "k2", "20 MΩ"),
      link("k2", 130, 180, 200, 180),
      link("w_g", 130, 120, 85, 120, 85, 335, 440, 335, 440, 180, 400, 180),
    ],
    swaps: [sym("resistor", "rc2", 200, 240, 90, "RC", "80 kΩ")],
  },
  steps: [
    {
      label: "Build the bridge.",
      body: "On the upper half, put Rx = 10 MΩ from column 5 to column 8 and RC = 100 kΩ from column 8 to column 11. On the lower half, put RA = 10 kΩ and RB = 100 Ω in the same columns. Column 11 goes to ground on both halves.",
      add: [
        resistor("rx", 1e7, "b5"),
        resistor("rc1", 1e5, "c8"),
        wire("w_c1", "a11", "-11", "black"),
        wire("w_a", "e5", "f5", "red"),
        resistor("ra", 1e4, "i5"),
        resistor("rb", 100, "h8"),
        wire("w_c2", "j11", "b-11", "black"),
        wire("w_gnd", "-1", "b-1", "black"),
      ],
      highlight: "rx",
      title: "Megohm Bridge",
      caption: "Ratio RA/RB = 100",
    },
    {
      label: "Measure the clean sample.",
      body: "Connect the supply, 30 V, and the detector. It reads zero at RC = 100 kΩ, so $R_x = 100\\,\\text{k}\\Omega \\times 100 = 10$ MΩ.",
      add: [
        supply("psu", "30 V", "a5", "-3"),
        voltmeter("det", "Detector", "a8", "j8"),
      ],
      set: { psu: { voltage: 30 } },
      highlight: "det",
      title: "Clean and Dry: Balanced",
      caption: "Rx = 100 kΩ × 100 = 10 MΩ",
      expect: { det: [0, 0.001] },
    },
    {
      label: "Let the surface get damp.",
      body: "The leakage over the surface is shown as two resistors of 20 MΩ, with the guard ring between them at column 18. The detector rises to 73 mV: the bridge is out of balance, although Rx is the same.",
      add: [
        wire("w_k1", "d5", "a15", "yellow"),
        resistor("k1", 2e7, "b15"),
        resistor("k2", 2e7, "c18"),
        wire("w_k2", "a21", "e8", "yellow"),
      ],
      highlight: "k1",
      title: "Surface Leakage in Parallel with Rx",
      caption: "Detector 73 mV",
      expect: { det: [0.0726, 0.001] },
    },
    {
      label: "Balance it without a guard.",
      body: "Lower RC to 80 kΩ. The detector reads zero, but the result is $80\\,\\text{k}\\Omega \\times 100 = 8$ MΩ. This is 10 MΩ in parallel with 40 MΩ, not the resistance of the sample.",
      drop: ["rc1"],
      add: [resistor("rc2", 8e4, "c8")],
      highlight: "rc2",
      title: "Balance without a Guard",
      caption: "8 MΩ: 20% too low",
      expect: { det: [0, 0.001] },
    },
    {
      label: "Connect the guard.",
      body: "Join the guard ring (column 18) to the joint of RA and RB, and set RC back to 100 kΩ. The detector reads zero again: $R_x = 10$ MΩ. The leakage is still there, but it no longer counts.",
      drop: ["rc2"],
      add: [resistor("rc1", 1e5, "c8"), wire("w_g", "e18", "g8", "green")],
      highlight: "w_g",
      title: "Guard Connected",
      caption: "Rx = 10 MΩ in spite of the leakage",
      expect: { det: [0, 0.001] },
    },
  ],
  observations: {
    paragraphs: ["Supply 30 V, RA/RB = 100."],
    table: {
      headers: ["Surface", "Guard", "RC at balance", "Rx = RC·RA/RB"],
      rows: [
        ["Clean", "–", "100 kΩ", "10 MΩ"],
        ["Damp", "not connected", "80 kΩ", "8 MΩ (wrong)"],
        ["Damp", "connected", "100 kΩ", "10 MΩ"],
      ],
    },
  },
  conclusion: [
    "The resistance under test is 10 MΩ. Surface leakage of 40 MΩ lowered the reading to 8 MΩ.",
    "With the guard ring joined to the ratio arms the leakage current was led past the measurement, and the reading was right again. High resistances should always be measured with a guard.",
  ],
});
