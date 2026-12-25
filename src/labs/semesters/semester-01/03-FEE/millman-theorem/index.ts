import { benchLab } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  resistor,
  supply,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, mark, sym } from "@/labs/schematics/draw";

/*
 * E1 = 9 V, 1 kΩ · E2 = 6 V, 2.2 kΩ · E3 = 5 V, 4.7 kΩ, load 1 kΩ
 *   Em = (9/1 + 6/2.2 + 5/4.7) / (1/1 + 1/2.2 + 1/4.7) = 7.67 V, Rm = 600 Ω
 */
export const millmanTheoremLab = benchLab({
  id: "millman-theorem",
  title: "Millman's Theorem",
  description:
    "Three sources with their resistances in parallel become one source: Em = 7.67 V behind Rm = 600 Ω. The load current is the same for both.",
  tags: ["millman", "parallel sources", "network theorem", "equivalent source"],
  aim: "To verify Millman's theorem: to replace three voltage sources in parallel, each with its own series resistance, by one source $E_m$ in series with one resistance $R_m$, and to show that a load takes the same current from both.",
  theory: [
    "Millman's theorem applies to any number of branches between the same two nodes, each made of a source $E_k$ in series with a resistance $R_k$. Seen from the two nodes, they act as a single source $E_m$ in series with a single resistance $R_m$.",
    "Each branch can be turned into a current source $E_k/R_k$ in parallel with $R_k$. Current sources in parallel add, and so do conductances. Hence $$\\boxed{E_m = \\frac{E_1/R_1 + E_2/R_2 + E_3/R_3}{1/R_1 + 1/R_2 + 1/R_3}}$$ and $$\\boxed{R_m = \\frac{1}{1/R_1 + 1/R_2 + 1/R_3}}$$",
    "With $E_1 = 9$ V, $R_1 = 1$ kΩ, $E_2 = 6$ V, $R_2 = 2.2$ kΩ, $E_3 = 5$ V and $R_3 = 4.7$ kΩ, the source currents add up to $9 + 2.727 + 1.064 = 12.79$ mA and the conductances to $1.667$ mS. So $E_m = 7.67$ V and $R_m = 600$ Ω.",
    "A load of 1 kΩ then takes $I_L = E_m / (R_m + R_L) = 7.67 / 1600 = 4.80$ mA. The theorem saves writing a set of node or mesh equations when many sources feed the same two nodes.",
  ],
  apparatus: [
    ["DC power supplies", "0–30 V, set to 9 V, 6 V and 5 V. Quantity: 3"],
    [
      "Resistors",
      "1 kΩ (2), 2.2 kΩ, 4.7 kΩ and 600 Ω (decade box), 1/4 W, ±5%",
    ],
    ["Digital voltmeter", "0–20 V DC. Quantity: 1"],
    ["Digital ammeter", "0–20 mA DC. Quantity: 1"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  drawing: {
    width: 440,
    height: 290,
    caption: "Em = Σ(E/R) / Σ(1/R),  Rm = 1 / Σ(1/R)",
    elements: [
      sym("vsource", "e1", 80, 190, 0, "E1", "9 V"),
      sym("resistor", "r1", 80, 110, 90, "R1", "1 kΩ"),
      line(80, 140, 80, 160),
      line(80, 80, 80, 60),
      sym("vsource", "e2", 170, 190, 0, "E2", "6 V"),
      sym("resistor", "r2", 170, 110, 90, "R2", "2.2 kΩ"),
      line(170, 140, 170, 160),
      line(170, 80, 170, 60),
      sym("vsource", "e3", 260, 190, 0, "E3", "5 V"),
      sym("resistor", "r3", 260, 110, 90, "R3", "4.7 kΩ"),
      line(260, 140, 260, 160),
      line(260, 80, 260, 60),
      line(80, 60, 330, 60, 330, 71),
      sym("resistor", "rl", 330, 190, 90, "RL", "1 kΩ"),
      mark("ammeter", "am", 330, 95, "IL"),
      line(330, 119, 330, 160),
      mark("voltmeter", "vm", 395, 150, "V"),
      line(330, 60, 395, 60, 395, 126),
      line(395, 174, 395, 240, 330, 240),
      line(80, 220, 80, 240, 330, 240, 330, 220),
      line(170, 220, 170, 240),
      line(260, 220, 260, 240),
      gnd(210, 240),
    ],
    swaps: [sym("resistor", "rm", 80, 110, 90, "Rm", "600 Ω")],
  },
  steps: [
    {
      label: "Connect the first source and its resistance.",
      body: "Insert R1 (1 kΩ) in row b from column 5 to column 8. Column 8 is node A. Connect the + terminal of supply E1 to column 5 and its − terminal to the ground rail. Keep the supply at 0 V.",
      add: [resistor("r1", 1000, "b5"), supply("e1", "E1", "r1.p1", "-3")],
      highlight: "r1",
      title: "First Branch: E1 and R1",
      caption: "Node A is the top line",
    },
    {
      label: "Add the second and third branches.",
      body: "Insert R2 (2.2 kΩ) in row c from column 8 to column 11 and connect E2 to column 11. Insert R3 (4.7 kΩ) in row b from column 12 to column 15 and connect E3 to column 12. Join column 15 to column 8 with a wire, so that all three branches meet at node A.",
      add: [
        resistor("r2", 2200, "c8"),
        supply("e2", "E2", "r2.p2", "-10"),
        resistor("r3", 4700, "b12"),
        supply("e3", "E3", "r3.p1", "-14"),
        wire("w_a", "r1.p2", "r3.p2"),
      ],
      highlight: "r3",
      title: "Three Branches in Parallel",
      caption: "Each source has its own series resistance",
    },
    {
      label: "Measure the open-circuit voltage.",
      body: "Connect the voltmeter from node A to ground. Set E1 = 9 V, E2 = 6 V and E3 = 5 V. With no load the meter reads $E_m$, about 7.67 V.",
      add: [voltmeter("vm", "V", "e8", "-8")],
      set: {
        e1: { voltage: 9 },
        e2: { voltage: 6 },
        e3: { voltage: 5 },
      },
      highlight: "vm",
      title: "No Load: V = Em",
      caption: "Em = 12.79 mA / 1.667 mS = 7.67 V",
      expect: { vm: [7.67, 0.01] },
    },
    {
      label: "Connect the load and measure its current.",
      body: "Insert the load RL (1 kΩ) in row c from column 17 to column 20 and take column 20 to the ground rail. Connect the ammeter from node A (column 15) to column 17. The load current is about 4.80 mA and node A falls to about 4.80 V.",
      add: [
        resistor("rl", 1000, "c17"),
        wire("w_rl", "rl.p2", "-18", "black"),
        ammeter("am", "IL", "e15", "e17"),
      ],
      highlight: "am",
      title: "Load on the Three Sources",
      caption: "IL = 4.80 mA, V = 4.80 V",
      expect: { am: [4.8e-3, 0.02e-3], vm: [4.8, 0.02] },
    },
    {
      label: "Build the Millman equivalent.",
      body: "Switch E2 and E3 off and take their two branches away. Replace R1 by $R_m$ = 600 Ω from a decade box. One source and one resistance are left; the load and the meters stay where they are.",
      drop: ["r1", "r2", "r3", "e2", "e3"],
      add: [resistor("rm", 600, "b5")],
      set: { e1: { voltage: 0 } },
      highlight: "rm",
      title: "One Source, One Resistance",
      caption: "Rm = 600 Ω",
    },
    {
      label: "Compare the load current.",
      body: "Set E1 to $E_m$ = 7.67 V. The ammeter shows about 4.79 mA and the voltmeter about 4.79 V, the same as with the three sources. The equivalent is right for this load; try it with another one by hand.",
      set: { e1: { voltage: 7.67 } },
      highlight: "am",
      title: "The Same Load Current",
      caption: "7.67 V / 1.6 kΩ = 4.79 mA",
      expect: { am: [4.79e-3, 0.02e-3], vm: [4.79, 0.02] },
    },
  ],
  observations: {
    paragraphs: [
      "E1 = 9 V, E2 = 6 V, E3 = 5 V. Calculated: $E_m$ = 7.67 V, $R_m$ = 600 Ω. Fill in the measured values.",
    ],
    table: {
      headers: ["Circuit", "Load", "IL expected (mA)", "IL measured (mA)"],
      rows: [
        ["Three sources", "1 kΩ", "4.80", ""],
        ["Millman equivalent", "1 kΩ", "4.79", ""],
      ],
    },
  },
  conclusion: [
    "Three sources in parallel, each behind its own resistance, were replaced by one source of 7.67 V behind 600 Ω. The 1 kΩ load took 4.8 mA from both circuits, which verifies Millman's theorem.",
    "The small difference comes from rounding $E_m$ and $R_m$. On a real board the ±5% tolerance of the resistors and the resistance of the ammeter add to it.",
  ],
});
