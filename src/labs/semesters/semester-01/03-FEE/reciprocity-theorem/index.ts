import { benchLab } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  resistor,
  supply,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, mark, sym } from "@/labs/schematics/draw";

/* I2 = 10 / (1 + 2.2‖3.3) · 2.2/5.5 = 10 / (3.3 + 1‖2.2) · 2.2/3.2 = 1.724 mA */
export const reciprocityTheoremLab = benchLab({
  id: "reciprocity-theorem",
  title: "Reciprocity Theorem",
  description:
    "A 10 V source in one branch of a T network drives 1.724 mA in another. Exchange the source and the ammeter, and the reading is the same.",
  tags: ["reciprocity", "network theorem", "bilateral network", "T network"],
  aim: "To verify the reciprocity theorem: in a linear, bilateral network with one source, the source and the ammeter can change places without changing the ammeter reading.",
  theory: [
    "Take a network made only of linear, bilateral elements (resistors, for example, which conduct equally well in both directions) with a single voltage source E in branch 1. Let it cause a current I in branch 2. The reciprocity theorem says that the same source, moved to branch 2, causes the same current I in branch 1.",
    "The ratio $E/I$ is the transfer resistance between the two branches. The theorem says that it has one value in both directions: $R_{12} = R_{21}$.",
    "For the T network used here, with the source at the left, the source current is $E / (R_1 + R_2 \\parallel R_3)$ and the part of it that reaches $R_3$ is $$I = \\frac{E}{R_1 + R_2 \\parallel R_3} \\cdot \\frac{R_2}{R_2 + R_3} = \\frac{E\\,R_2}{R_1R_2 + R_2R_3 + R_3R_1}$$ The last form does not change when $R_1$ and $R_3$ are exchanged, which proves the theorem for this network.",
    "With E = 10 V, $R_1$ = 1 kΩ, $R_2$ = 2.2 kΩ and $R_3$ = 3.3 kΩ this gives $I = 22 / 12.76 = 1.724$ mA. The theorem does not hold for networks with diodes, transistors or dependent sources, nor for the total source current, which does change.",
  ],
  apparatus: [
    ["DC power supply", "0–30 V, set to 10 V. Quantity: 1"],
    ["Resistors", "1 kΩ, 2.2 kΩ and 3.3 kΩ, 1/4 W, ±5%"],
    ["Digital ammeter", "0–20 mA DC. Quantity: 1"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  drawing: {
    width: 400,
    height: 260,
    caption: "I = E·R2 / (R1R2 + R2R3 + R3R1)",
    elements: [
      sym("vsource", "e_left", 80, 140, 0, "E", "10 V"),
      line(80, 116, 80, 70, 110, 70),
      line(80, 164, 80, 210, 320, 210, 320, 164),
      sym("resistor", "r1", 140, 70, 0, "R1", "1 kΩ"),
      line(170, 70, 230, 70),
      sym("resistor", "r2", 200, 140, 90, "R2", "2.2 kΩ"),
      line(200, 70, 200, 110),
      line(200, 170, 200, 210),
      sym("resistor", "r3", 260, 70, 0, "R3", "3.3 kΩ"),
      line(290, 70, 320, 70, 320, 116),
      mark("ammeter", "am_right", 320, 140, "I"),
      gnd(200, 210),
    ],
    swaps: [
      sym("vsource", "e_right", 320, 140, 0, "E", "10 V"),
      mark("ammeter", "am_left", 80, 140, "I"),
    ],
  },
  steps: [
    {
      label: "Build the T network.",
      body: "Insert R1 (1 kΩ) in row b from column 5 to column 8. Insert R2 (2.2 kΩ) in row c from column 8 to column 11 and take column 11 to the ground rail. Join column 8 to column 13 with a wire and insert R3 (3.3 kΩ) in row b from column 13 to column 16.",
      add: [
        resistor("r1", 1000, "b5"),
        resistor("r2", 2200, "c8"),
        wire("w_r2", "r2.p2", "-9", "black"),
        wire("w_n", "r1.p2", "r3.p1"),
        resistor("r3", 3300, "b13"),
      ],
      highlight: "r2",
      title: "The T Network",
      caption: "Branch 1 is on the left, branch 2 on the right",
    },
    {
      label: "Put the source in branch 1.",
      body: "Connect the supply from column 5 to the ground rail, and the ammeter from column 16 to the ground rail. Keep the supply at 0 V while wiring.",
      add: [
        supply("e_left", "E", "r1.p1", "-3"),
        ammeter("am_right", "I", "r3.p2", "-16"),
      ],
      highlight: "e_left",
      title: "Source Left, Ammeter Right",
      caption: "An ammeter is almost a short circuit",
    },
    {
      label: "Read the current in branch 2.",
      body: "Set the supply to 10 V. The ammeter in branch 2 shows about 1.724 mA. The transfer resistance is $10 / 1.724 = 5.8$ kΩ.",
      set: { e_left: { voltage: 10 } },
      highlight: "am_right",
      title: "Current in Branch 2",
      caption: "I = 1.724 mA",
      expect: { am_right: [1.724e-3, 0.005e-3] },
    },
    {
      label: "Exchange the source and the ammeter.",
      body: "Switch the supply off. Move it to column 16 and move the ammeter to column 5, both with their other lead on the ground rail. The resistors stay as they are.",
      drop: ["e_left", "am_right"],
      add: [
        supply("e_right", "E", "r3.p2", "-16"),
        ammeter("am_left", "I", "r1.p1", "-3"),
      ],
      highlight: "e_right",
      title: "Source Right, Ammeter Left",
      caption: "The network itself is unchanged",
    },
    {
      label: "Read the current in branch 1.",
      body: "Set the supply to 10 V again. The ammeter, now in branch 1, shows the same 1.724 mA. The current out of the supply is different (2.51 mA instead of 4.31 mA), so only the transfer current is reciprocal.",
      set: { e_right: { voltage: 10 } },
      highlight: "am_left",
      title: "The Same Current in Branch 1",
      caption: "I = 1.724 mA",
      expect: { am_left: [1.724e-3, 0.005e-3] },
    },
    {
      label: "Repeat with another voltage.",
      body: "Set the supply to 5 V. The current halves to 0.862 mA, because the network is linear: the ratio E/I stays 5.8 kΩ.",
      set: { e_right: { voltage: 5 } },
      highlight: "e_right",
      title: "Half the Voltage",
      caption: "I = 0.862 mA, E/I = 5.8 kΩ",
      expect: { am_left: [0.862e-3, 0.003e-3] },
    },
  ],
  observations: {
    paragraphs: ["Record the ammeter reading for both positions."],
    table: {
      headers: [
        "E (V)",
        "Source in",
        "Ammeter in",
        "I expected (mA)",
        "I measured (mA)",
        "E/I (kΩ)",
      ],
      rows: [
        ["10", "branch 1", "branch 2", "1.724", "", "5.8"],
        ["10", "branch 2", "branch 1", "1.724", "", "5.8"],
        ["5", "branch 2", "branch 1", "0.862", "", "5.8"],
      ],
    },
  },
  conclusion: [
    "The current in one branch due to a source in the other was 1.724 mA in both directions. The transfer resistance of 5.8 kΩ is the same both ways, which verifies the reciprocity theorem.",
    "The result rests on the network being linear and bilateral, with only one source in it.",
  ],
});
