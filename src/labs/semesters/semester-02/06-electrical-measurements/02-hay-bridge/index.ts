import { bridgeLab, C, L, R } from "../_bridge";

/* C1 = 0.1 µF, R1 = 51 Ω, 1 kHz: ωC1R1 = 0.0320, Lx = 99.9 mH, Rx = 20.1 Ω, Q = 31.2 */
export const hayBridgeLab = bridgeLab({
  id: "hay-bridge",
  title: "Self-Inductance of a High-Q Coil by Hay's Bridge",
  description:
    "A coil with Q = 31 balanced against R1 and C1 in series: 99.9 mH and 20 Ω. Then change the frequency and see the balance break.",
  tags: ["hay bridge", "inductance", "high q", "ac bridge", "quality factor"],
  aim: "To measure the inductance, the resistance and the quality factor of a high-Q coil with Hay's bridge.",
  theory: [
    "Hay's bridge is Maxwell's bridge with $R_1$ and $C_1$ in SERIES. For a coil with a high Q this needs a small $R_1$, where Maxwell's bridge would need a very large one.",
    "The balance condition is $(R_1 + 1/j\\omega C_1)(R_x + j\\omega L_x) = R_2R_3$. Its two parts give $$\\boxed{\\begin{gathered} L_x = \\frac{R_2R_3C_1}{1 + \\omega^2C_1^2R_1^2} \\\\[4pt] R_x = \\frac{\\omega^2C_1^2R_1R_2R_3}{1 + \\omega^2C_1^2R_1^2} \\end{gathered}}$$",
    "The quality factor is $Q = \\omega L_x/R_x = 1/(\\omega C_1R_1)$. With it the first formula becomes $L_x = R_2R_3C_1/(1 + 1/Q^2)$. For Q above 10 the bracket differs from 1 by less than 1%, and $L_x \\approx R_2R_3C_1$.",
    "The frequency does appear in the formulas, so the balance holds at one frequency only and $R_x$ is only as good as the value of ω. For a coil of low Q this is a drawback, and Maxwell's bridge is better.",
  ],
  apparatus: [
    ["Audio oscillator", "1 kHz, 5 V peak. Quantity: 1"],
    ["Detector", "AC millivoltmeter. Quantity: 1"],
    ["Standard resistors", "1 kΩ (2) and a decade box to 1 kΩ"],
    ["Standard capacitor", "Decade box, 1 nF to 1 µF. Quantity: 1"],
    ["Unknown coil", "About 0.1 H, low resistance. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  caption: "Lx = R2·R3·C1 / (1 + ω²C1²R1²),  Q = 1 / (ωC1R1)",
  steps: [
    {
      label: "Build the four arms.",
      body: "On the upper half, put C1 = 68 nF and R1 = 200 Ω in series, followed by R2 = 1 kΩ to ground. On the lower half, put R3 = 1 kΩ and the unknown coil. The coil is drawn as its inductance and its winding resistance.",
      arms: {
        ab: [C("C1", 0.068), R("R1", 200)],
        bc: [R("R2", 1000)],
        ad: [R("R3", 1000)],
        dc: [L("Lx", 0.0999), R("Rx", 20)],
      },
      highlight: "C1",
      title: "Four Arms of Hay's Bridge",
      caption: "R1 and C1 are in series",
    },
    {
      label: "Connect the source and the detector.",
      body: "Connect the oscillator (1 kHz, 5 V peak) and the detector. It shows 538 mV.",
      connect: true,
      set: { fg: { frequency: 1000, amplitude: 5 } },
      highlight: "det",
      title: "Out of Balance",
      caption: "Detector 538 mV",
      expect: { det: [0.538, 0.01] },
    },
    {
      label: "Adjust C1.",
      body: "Raise C1 to 0.1 µF. The detector falls to 139 mV, its lowest value for this R1.",
      arms: { ab: [C("C1", 0.1), R("R1", 200)] },
      highlight: "C1",
      title: "C1 = 0.1 µF",
      caption: "Detector 139 mV",
      expect: { det: [0.139, 0.005] },
    },
    {
      label: "Lower R1.",
      body: "Set R1 to 100 Ω. The detector falls to 47 mV. The resistance of a high-Q coil calls for a small R1.",
      arms: { ab: [C("C1", 0.1), R("R1", 100)] },
      highlight: "R1",
      title: "R1 = 100 Ω",
      caption: "Detector 47 mV",
      expect: { det: [0.047, 0.004] },
    },
    {
      label: "Find the null.",
      body: "At R1 = 51 Ω the detector reads practically zero. $\\omega C_1R_1 = 0.032$, so $L_x = 0.1/(1 + 0.001) = 99.9$ mH, $R_x = 0.032^2 \\times 10^6/51 = 20.1$ Ω and $Q = 1/0.032 = 31$.",
      arms: { ab: [C("C1", 0.1), R("R1", 51)] },
      highlight: "R1",
      title: "Balance: R1 = 51 Ω",
      caption: "Lx = 99.9 mH, Rx = 20 Ω, Q = 31",
      expect: { det: [0, 0.006] },
    },
    {
      label: "Change the frequency.",
      body: "Set the oscillator to 500 Hz. The detector rises to 47 mV: the balance is lost. Hay's bridge must be used at a known, steady frequency.",
      set: { fg: { frequency: 500 } },
      highlight: "fg",
      title: "Not Balanced at 500 Hz",
      caption: "Detector 47 mV",
      expect: { det: [0.047, 0.004] },
    },
  ],
  observations: {
    paragraphs: ["R2 = R3 = 1 kΩ, f = 1 kHz unless stated."],
    table: {
      headers: ["C1", "R1", "f", "Detector (mV)", "Result"],
      rows: [
        ["68 nF", "200 Ω", "1 kHz", "538", "–"],
        ["0.1 µF", "200 Ω", "1 kHz", "139", "–"],
        ["0.1 µF", "100 Ω", "1 kHz", "47", "–"],
        ["0.1 µF", "51 Ω", "1 kHz", "0", "Lx = 99.9 mH, Rx = 20 Ω, Q = 31"],
        ["0.1 µF", "51 Ω", "500 Hz", "47", "Balance lost"],
      ],
    },
  },
  conclusion: [
    "Hay's bridge balanced with a small series resistance of 51 Ω and gave 99.9 mH, 20 Ω and Q = 31 for the coil.",
    "The balance held only at 1 kHz. For a high-Q coil the inductance is still nearly independent of frequency, but the resistance is not.",
  ],
});
