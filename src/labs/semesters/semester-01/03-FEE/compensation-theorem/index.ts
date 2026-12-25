import { benchLab } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  resistor,
  supply,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, link, mark, sym } from "@/labs/schematics/draw";

/*
 * Seen from R3: 6.875 V behind 687.5 Ω.
 *   I = 6.875/1687.5 = 4.074 mA, I' = 6.875/2157.5 = 3.187 mA
 *   Vc = I·ΔR = 1.915 V, ΔI = −1.915/2157.5 = −0.888 mA
 */
export const compensationTheoremLab = benchLab({
  id: "compensation-theorem",
  title: "Compensation Theorem",
  description:
    "A branch resistance grows by ΔR = 470 Ω. The change of the current, −0.888 mA, is what a single source Vc = I·ΔR causes in the network with its own source off.",
  tags: ["compensation", "network theorem", "change of resistance"],
  aim: "To verify the compensation theorem: when a branch that carries a current I changes its resistance by ΔR, every change in the network is the one caused by a source $V_c = I\\,\\Delta R$ in that branch, opposing I, with all other sources switched off.",
  theory: [
    "Resistances change: a part warms up, or a meter is put into a branch. The compensation theorem gives the change of the currents directly, without solving the whole network again.",
    "Let a branch of resistance R carry the current I. If the resistance becomes $R + \\Delta R$, the current becomes $I + \\Delta I$. By superposition, the changes alone are found in the same network with all its sources off, the branch at its new value $R + \\Delta R$, and one source $$\\boxed{V_c = I\\,\\Delta R}$$ in the branch, directed against the original current.",
    "Here E = 10 V feeds R1 = 1 kΩ in series and R2 = 2.2 kΩ across the line. The branch under test, R3 = 1 kΩ, sees 6.875 V behind 687.5 Ω, so $I = 6.875/1687.5 = 4.07$ mA. With ΔR = 470 Ω the current falls to $6.875/2157.5 = 3.19$ mA, a change of −0.888 mA.",
    "The theorem says the same with one step: $V_c = 4.074 \\times 0.47 = 1.915$ V, and $\\Delta I = -1.915/(687.5 + 1470) = -0.888$ mA. It holds for linear networks, and is the basis of estimating the error an ammeter makes by its own resistance.",
  ],
  apparatus: [
    ["DC power supplies", "0–30 V. Quantity: 2"],
    ["Resistors", "1 kΩ (2), 2.2 kΩ and 470 Ω, 1/4 W, ±5%"],
    ["Digital ammeter", "0–20 mA DC. Quantity: 1"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  drawing: {
    width: 480,
    height: 290,
    caption: "Vc = I·ΔR acts against the original current",
    elements: [
      sym("vsource", "e", 70, 160, 0, "E", "10 V"),
      line(70, 130, 70, 70, 100, 70),
      sym("resistor", "r1", 130, 70, 0, "R1", "1 kΩ"),
      line(160, 70, 220, 70),
      sym("resistor", "r2", 190, 160, 90, "R2", "2.2 kΩ"),
      line(190, 70, 190, 130),
      line(190, 190, 190, 240),
      sym("resistor", "r3", 250, 70, 0, "R3", "1 kΩ"),
      line(280, 70, 310, 70),
      sym("resistor", "rd", 340, 70, 0, "ΔR", "470 Ω"),
      line(370, 70, 410, 70, 410, 100),
      sym("vsource", "vc", 410, 130, 0, "Vc", "1.915 V"),
      line(410, 160, 410, 176),
      mark("ammeter", "am", 410, 200, "I"),
      line(410, 224, 410, 240, 70, 240, 70, 190),
      gnd(130, 240),
    ],
    swaps: [link("w_d", 310, 70, 370, 70), link("w_c", 410, 100, 410, 160)],
  },
  steps: [
    {
      label: "Build the network.",
      body: "Insert R1 (1 kΩ) in row b from column 5 to column 8 and R2 (2.2 kΩ) in row c from column 8 to column 11, with column 11 to ground. Join column 8 to column 13 and insert R3 (1 kΩ) in row b from column 13 to column 16. Two jumpers, 16 to 19 and 19 to 21, keep places free for ΔR and Vc.",
      add: [
        resistor("r1", 1000, "b5"),
        resistor("r2", 2200, "c8"),
        wire("w_r2", "r2.p2", "-9", "black"),
        wire("w_n", "r1.p2", "r3.p1"),
        resistor("r3", 1000, "b13"),
        wire("w_d", "d16", "d19", "green"),
        wire("w_c", "b19", "b21", "green"),
      ],
      highlight: "r3",
      title: "The Branch under Test is R3",
      caption: "Jumpers hold the places of ΔR and Vc",
    },
    {
      label: "Measure the original current I.",
      body: "Connect the ammeter from column 21 to ground and the supply to column 5. Set it to 10 V. The branch current is I = 4.07 mA.",
      add: [supply("e", "E", "r1.p1", "-3"), ammeter("am", "I", "e21", "-20")],
      set: { e: { voltage: 10 } },
      highlight: "am",
      title: "Original Current",
      caption: "I = 4.07 mA",
      expect: { am: [4.074e-3, 0.005e-3] },
    },
    {
      label: "Increase the branch resistance by ΔR.",
      body: "Take out the jumper from column 16 to 19 and insert ΔR = 470 Ω in row c in its place. The current falls to 3.19 mA. The change is $\\Delta I = 3.187 - 4.074 = -0.887$ mA.",
      drop: ["w_d"],
      add: [resistor("rd", 470, "c16")],
      highlight: "rd",
      title: "The Branch Changes by ΔR",
      caption: "I + ΔI = 3.19 mA",
      expect: { am: [3.187e-3, 0.005e-3] },
    },
    {
      label: "Replace the source by the compensation source.",
      body: "Turn E down to 0 V; a supply at 0 V is a short circuit. Take out the jumper from column 19 to 21 and connect a second supply Vc there, + on column 19, so that it opposes the original current.",
      drop: ["w_c"],
      add: [supply("vc", "Vc", "d19", "d21")],
      set: { e: { voltage: 0 } },
      highlight: "vc",
      title: "Only Vc is Left",
      caption: "E = 0 V: a short circuit",
    },
    {
      label: "Measure the change by itself.",
      body: "Set $V_c = I\\,\\Delta R = 4.074 \\times 0.47 = 1.915$ V. The ammeter shows −0.888 mA. This is exactly the change found in step 3.",
      set: { vc: { voltage: 1.915 } },
      highlight: "am",
      title: "Vc Alone Gives ΔI",
      caption: "ΔI = −0.888 mA",
      expect: { am: [-0.888e-3, 0.003e-3] },
    },
  ],
  observations: {
    paragraphs: [
      "Compare the change found by measuring twice with the change caused by the compensation source.",
    ],
    table: {
      headers: ["Quantity", "Expected", "Measured"],
      rows: [
        ["I with R3 = 1 kΩ", "4.074 mA", ""],
        ["I + ΔI with R3 + ΔR", "3.187 mA", ""],
        ["ΔI from the two readings", "−0.887 mA", ""],
        ["Vc = I·ΔR", "1.915 V", ""],
        ["ΔI caused by Vc alone", "−0.888 mA", ""],
      ],
    },
  },
  conclusion: [
    "Raising the branch resistance by 470 Ω lowered its current by 0.887 mA. The source Vc = I·ΔR = 1.915 V, acting alone in the changed network, produced −0.888 mA. The two agree, which verifies the compensation theorem.",
  ],
});
