import { bridgeLab, C, L, R } from "../_bridge";

/* Lx = C1·R2·R3 = 100 mH, Rx = R3·C1/C2 = 100 Ω */
export const owenBridgeLab = bridgeLab({
  id: "owen-bridge",
  title: "Self-Inductance by Owen's Bridge",
  description:
    "R2 and C2 sit in one arm and are adjusted one after the other. The coil comes out at 100 mH and 100 Ω, at any frequency.",
  tags: [
    "owen bridge",
    "inductance",
    "ac bridge",
    "null method",
    "standard capacitor",
  ],
  aim: "To measure the self-inductance and the resistance of a coil in terms of capacitance with Owen's bridge.",
  theory: [
    "In Owen's bridge the arm opposite the coil is a fixed standard capacitor $C_1$. One of the other arms holds the two adjustable parts, $R_2$ and $C_2$ in series; the last arm is a fixed resistor $R_3$.",
    "The balance condition is $\\frac{1}{j\\omega C_1}(R_x + j\\omega L_x) = R_3\\left(R_2 + \\frac{1}{j\\omega C_2}\\right)$, which gives $$\\boxed{\\begin{gathered} L_x = C_1R_2R_3 \\\\[4pt] R_x = R_3\\frac{C_1}{C_2} \\end{gathered}}$$",
    "$R_2$ sets the inductance and $C_2$ the resistance, so the two adjustments are independent and both are in the same arm. The frequency does not appear.",
    "The bridge measures a wide range of inductances. Its drawback is $C_2$: a coil with a low resistance (high Q) needs a large variable capacitor, which is costly.",
  ],
  apparatus: [
    ["Audio oscillator", "1 kHz, 5 V peak. Quantity: 1"],
    ["Detector", "AC millivoltmeter. Quantity: 1"],
    ["Standard capacitors", "0.1 µF fixed and a decade box to 10 µF"],
    ["Standard resistors", "1 kΩ fixed and a decade box to 10 kΩ"],
    ["Unknown coil", "About 0.1 H. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  caption: "Lx = C1·R2·R3,  Rx = R3·C1 / C2",
  steps: [
    {
      label: "Build the four arms.",
      body: "On the upper half, put C1 = 0.1 µF followed by R3 = 1 kΩ to ground. On the lower half, put C2 = 2.2 µF and R2 = 470 Ω in series, followed by the unknown coil, drawn as its inductance and its winding resistance.",
      arms: {
        ab: [C("C1", 0.1)],
        bc: [R("R3", 1000)],
        ad: [C("C2", 2.2), R("R2", 470)],
        dc: [L("Lx", 0.1), R("Rx", 100)],
      },
      highlight: "C1",
      title: "Four Arms of Owen's Bridge",
      caption: "R2 and C2 are the adjustable parts",
    },
    {
      label: "Connect the source and the detector.",
      body: "Connect the oscillator (1 kHz, 5 V peak) and the detector. It shows 1.27 V, far from balance.",
      connect: true,
      set: { fg: { frequency: 1000, amplitude: 5 } },
      highlight: "det",
      title: "Out of Balance",
      caption: "Detector 1.27 V",
      expect: { det: [1.267, 0.02] },
    },
    {
      label: "Adjust R2.",
      body: "Raise R2 to 1 kΩ. The detector falls to 132 mV, the lowest value that R2 can give. The inductance is balanced.",
      arms: { ad: [C("C2", 2.2), R("R2", 1000)] },
      highlight: "R2",
      title: "R2 = 1 kΩ",
      caption: "Detector 132 mV",
      expect: { det: [0.132, 0.005] },
    },
    {
      label: "Adjust C2 to the null.",
      body: "Lower C2 to 1 µF. The detector falls to zero. $L_x = 0.1\\,\\mu\\text{F} \\times 1000 \\times 1000 = 100$ mH and $R_x = 1000 \\times 0.1/1 = 100$ Ω.",
      arms: { ad: [C("C2", 1), R("R2", 1000)] },
      highlight: "C2",
      title: "Balance: C2 = 1 µF",
      caption: "Lx = 100 mH, Rx = 100 Ω",
      expect: { det: [0, 0.008] },
    },
    {
      label: "Change the frequency.",
      body: "Set the oscillator to 2 kHz. The detector stays at zero: neither formula contains the frequency.",
      set: { fg: { frequency: 2000 } },
      highlight: "fg",
      title: "Still Balanced at 2 kHz",
      caption: "Balance does not depend on frequency",
      expect: { det: [0, 0.008] },
    },
  ],
  observations: {
    paragraphs: ["C1 = 0.1 µF, R3 = 1 kΩ."],
    table: {
      headers: ["R2", "C2", "Detector", "Lx = C1R2R3", "Rx = R3C1/C2"],
      rows: [
        ["470 Ω", "2.2 µF", "1.27 V", "–", "–"],
        ["1 kΩ", "2.2 µF", "132 mV", "–", "–"],
        ["1 kΩ", "1 µF", "0", "100 mH", "100 Ω"],
      ],
    },
  },
  conclusion: [
    "Owen's bridge gave 100 mH and 100 Ω for the coil. Two adjustments were enough, because R2 acts only on the inductance and C2 only on the resistance.",
    "The balance held when the frequency was doubled.",
  ],
});
