import { bridgeLab, C, L, R } from "../_bridge";

/* Lx = R2·R3·C1 = 100 mH, Rx = R2·R3/R1 = 100 Ω */
export const maxwellBridgeLab = bridgeLab({
  id: "maxwell-bridge",
  title: "Self-Inductance by Maxwell's Bridge",
  description:
    "Balance a coil against a standard capacitor. The detector falls from 785 mV to zero, and L = 100 mH, R = 100 Ω follow from the settings.",
  tags: [
    "maxwell bridge",
    "inductance",
    "ac bridge",
    "quality factor",
    "null method",
  ],
  aim: "To measure the self-inductance, the resistance and the quality factor of a coil with Maxwell's inductance-capacitance bridge.",
  theory: [
    "An AC bridge has four arms between a source and a detector. The detector reads zero when $Z_1 Z_4 = Z_2 Z_3$, where $Z_1$ and $Z_4$ are opposite arms. This is one condition for the size and one for the phase, so two parts must be adjusted.",
    "In Maxwell's bridge the unknown coil, $R_x$ in series with $L_x$, stands opposite an arm with $R_1$ and $C_1$ in PARALLEL. The other two arms are the resistors $R_2$ and $R_3$. At balance $$R_x + j\\omega L_x = R_2 R_3\\left(\\frac{1}{R_1} + j\\omega C_1\\right)$$",
    "Comparing the two parts gives $$\\boxed{\\begin{gathered} R_x = \\frac{R_2R_3}{R_1} \\\\[4pt] L_x = R_2R_3C_1 \\end{gathered}}$$ The frequency does not appear, so the source need not be exact or pure. $R_1$ affects only $R_x$ and $C_1$ only $L_x$, so the two adjustments do not disturb each other.",
    "The quality factor is $Q = \\omega L_x/R_x = \\omega C_1R_1$. The bridge suits coils with Q from 1 to 10. For a higher Q, $R_1$ would have to be very large; Hay's bridge is used instead.",
  ],
  apparatus: [
    ["Audio oscillator", "1 kHz, 5 V peak. Quantity: 1"],
    ["Detector", "AC millivoltmeter (or headphones). Quantity: 1"],
    ["Standard resistors", "1 kΩ (2) and a decade box to 10 kΩ"],
    ["Standard capacitor", "Decade box, 1 nF to 1 µF. Quantity: 1"],
    ["Unknown coil", "About 0.1 H. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  caption: "Lx = R2·R3·C1,  Rx = R2·R3 / R1",
  steps: [
    {
      label: "Build the four arms.",
      body: "On the upper half, build the arm with R1 = 4.7 kΩ and C1 = 47 nF in parallel, followed by R2 = 1 kΩ to ground. On the lower half, build R3 = 1 kΩ followed by the unknown coil to ground. The coil is drawn as its inductance and its winding resistance; on a real bench they are one part.",
      arms: {
        ab: [[R("R1", 4700), C("C1", 0.047)]],
        bc: [R("R2", 1000)],
        ad: [R("R3", 1000)],
        dc: [L("Lx", 0.1), R("Rx", 100)],
      },
      highlight: "Lx",
      title: "Four Arms of Maxwell's Bridge",
      caption: "The coil stands opposite R1 and C1",
    },
    {
      label: "Connect the source and the detector.",
      body: "Connect the oscillator across the bridge and the detector between the two middle points. Set 1 kHz, 5 V peak. The detector shows 785 mV: the bridge is far from balance.",
      connect: true,
      set: { fg: { frequency: 1000, amplitude: 5 } },
      highlight: "det",
      title: "Out of Balance",
      caption: "Detector 785 mV",
      expect: { det: [0.785, 0.01] },
    },
    {
      label: "Adjust C1.",
      body: "Raise C1 to 68 nF: the detector falls to 500 mV. The change is in the right direction.",
      arms: { ab: [[R("R1", 4700), C("C1", 0.068)]] },
      highlight: "C1",
      title: "C1 = 68 nF",
      caption: "Detector 500 mV",
      expect: { det: [0.5, 0.01] },
    },
    {
      label: "Find the lowest reading with C1.",
      body: "At C1 = 0.1 µF the detector reads 230 mV. A larger or a smaller C1 gives more, so this is the best that C1 alone can do. The inductive part is balanced; what is left comes from the resistance.",
      arms: { ab: [[R("R1", 4700), C("C1", 0.1)]] },
      highlight: "C1",
      title: "C1 = 0.1 µF: Lowest Point",
      caption: "Detector 230 mV",
      expect: { det: [0.23, 0.006] },
    },
    {
      label: "Adjust R1 to the null.",
      body: "Raise R1 to 10 kΩ. The detector falls to zero. Now $L_x = 1000 \\times 1000 \\times 0.1\\,\\mu\\text{F} = 0.1$ H and $R_x = 1000 \\times 1000/10\\,000 = 100$ Ω. The quality factor at 1 kHz is $\\omega C_1R_1 = 6.28$.",
      arms: { ab: [[R("R1", 10000), C("C1", 0.1)]] },
      highlight: "R1",
      title: "Balance: R1 = 10 kΩ",
      caption: "Detector 0: Lx = 100 mH, Rx = 100 Ω",
      expect: { det: [0, 0.005] },
    },
    {
      label: "Change the frequency.",
      body: "Set the oscillator to 500 Hz. The detector stays at zero, because the frequency does not appear in the balance conditions.",
      set: { fg: { frequency: 500 } },
      highlight: "fg",
      title: "Still Balanced at 500 Hz",
      caption: "Balance does not depend on frequency",
      expect: { det: [0, 0.005] },
    },
  ],
  observations: {
    paragraphs: [
      "R2 = R3 = 1 kΩ. Record the settings at balance and work out the coil.",
    ],
    table: {
      headers: ["R1", "C1", "Detector (mV)", "Lx = R2R3C1", "Rx = R2R3/R1"],
      rows: [
        ["4.7 kΩ", "47 nF", "785", "–", "–"],
        ["4.7 kΩ", "68 nF", "500", "–", "–"],
        ["4.7 kΩ", "0.1 µF", "230", "–", "–"],
        ["10 kΩ", "0.1 µF", "0", "100 mH", "100 Ω"],
      ],
    },
  },
  conclusion: [
    "The bridge balanced at R1 = 10 kΩ and C1 = 0.1 µF, so the coil has 100 mH and 100 Ω, and Q = 6.3 at 1 kHz.",
    "The two adjustments were independent of each other and the balance held at another frequency. These are the strong points of Maxwell's bridge for coils of medium Q.",
  ],
});
