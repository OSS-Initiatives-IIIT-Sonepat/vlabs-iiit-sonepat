import { bridgeLab, C, R } from "../_bridge";

/* Cx = C2·R4/R3 = 0.1 µF, rx = R3·C4/C2 = 100 Ω, tan δ = ωC4R4 = 0.0628 */
export const scheringBridgeLab = bridgeLab({
  id: "schering-bridge",
  title: "Capacitance and Dissipation Factor by Schering Bridge",
  description:
    "Measure a lossy capacitor: C4 balances its loss and R3 its capacitance. Result: 0.1 µF with a series loss of 100 Ω, tan δ = 0.063.",
  tags: [
    "schering bridge",
    "capacitance",
    "dissipation factor",
    "loss angle",
    "ac bridge",
  ],
  aim: "To measure the capacitance, the series loss resistance and the dissipation factor of a capacitor with the Schering bridge.",
  theory: [
    "A real capacitor loses a little power. It is described as an ideal capacitance $C_x$ in series with a small resistance $r_x$. The current leads the voltage by slightly less than 90°; the missing angle is the loss angle δ, and $D = \\tan\\delta = \\omega C_xr_x$ is the dissipation factor.",
    "In the Schering bridge, $C_x$ stands next to a loss-free standard capacitor $C_2$. The lower arms are the resistor $R_3$ and the resistor $R_4$ with a variable capacitor $C_4$ across it.",
    "Balance requires $\\left(r_x + \\frac{1}{j\\omega C_x}\\right)\\frac{R_4}{1 + j\\omega C_4R_4} = \\frac{R_3}{j\\omega C_2}$, which gives $$\\boxed{\\begin{gathered} C_x = C_2\\frac{R_4}{R_3} \\\\[4pt] r_x = R_3\\frac{C_4}{C_2} \\\\[4pt] D = \\omega C_4R_4 \\end{gathered}}$$",
    "With $R_4$ and the frequency fixed, the dial of $C_4$ can be marked directly in tan δ. In high-voltage work nearly the whole voltage is across $C_x$ and $C_2$, and the adjustable arms stay near ground, safe to touch. The bridge is the standard test for insulators, cables and oil.",
  ],
  apparatus: [
    ["Audio oscillator", "1 kHz, 5 V peak. Quantity: 1"],
    ["Detector", "AC millivoltmeter. Quantity: 1"],
    [
      "Standard capacitor",
      "0.1 µF, loss-free (polystyrene or mica). Quantity: 1",
    ],
    ["Decade capacitor box", "1 nF to 0.1 µF. Quantity: 1"],
    ["Standard resistors", "1 kΩ fixed and a decade box to 10 kΩ"],
    ["Capacitor under test", "About 0.1 µF, lossy. Quantity: 1"],
  ],
  caption: "Cx = C2·R4 / R3,  rx = R3·C4 / C2",
  steps: [
    {
      label: "Build the four arms.",
      body: "On the upper half, put the capacitor under test, drawn as Cx and its loss rx, followed by R3 = 680 Ω to ground. On the lower half, put C2 = 0.1 µF followed by R4 = 1 kΩ with C4 = 4.7 nF across it.",
      arms: {
        ab: [C("Cx", 0.1), R("rx", 100)],
        bc: [R("R3", 680)],
        ad: [C("C2", 0.1)],
        dc: [[R("R4", 1000), C("C4", 0.0047)]],
      },
      highlight: "Cx",
      title: "Four Arms of the Schering Bridge",
      caption: "rx stands for the loss inside the capacitor",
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
      label: "Adjust R3.",
      body: "Raise R3 to 1 kΩ. The detector falls to 51 mV, the lowest value that R3 can give. The capacitance is balanced.",
      arms: { bc: [R("R3", 1000)] },
      highlight: "R3",
      title: "R3 = 1 kΩ",
      caption: "Detector 51 mV",
      expect: { det: [0.051, 0.004] },
    },
    {
      label: "Adjust C4 to the null.",
      body: "Raise C4 to 10 nF. The detector falls to zero. $C_x = 0.1 \\times 1000/1000 = 0.1$ µF, $r_x = 1000 \\times 0.01/0.1 = 100$ Ω and $\\tan\\delta = 2\\pi \\times 1000 \\times 10\\,\\text{nF} \\times 1\\,\\text{k}\\Omega = 0.063$.",
      arms: { dc: [[R("R4", 1000), C("C4", 0.01)]] },
      highlight: "C4",
      title: "Balance: C4 = 10 nF",
      caption: "Cx = 0.1 µF, rx = 100 Ω, tan δ = 0.063",
      expect: { det: [0, 0.005] },
    },
    {
      label: "Go past the balance.",
      body: "Raise C4 further to 22 nF. The detector rises again, to 109 mV. The null is a true minimum with larger readings on both sides.",
      arms: { dc: [[R("R4", 1000), C("C4", 0.022)]] },
      highlight: "C4",
      title: "C4 Too Large",
      caption: "Detector 109 mV",
      expect: { det: [0.109, 0.005] },
    },
  ],
  observations: {
    paragraphs: ["C2 = 0.1 µF, R4 = 1 kΩ, f = 1 kHz."],
    table: {
      headers: ["R3", "C4", "Detector (mV)", "Result"],
      rows: [
        ["680 Ω", "4.7 nF", "538", "–"],
        ["1 kΩ", "4.7 nF", "51", "–"],
        ["1 kΩ", "10 nF", "0", "Cx = 0.1 µF, rx = 100 Ω, tan δ = 0.063"],
        ["1 kΩ", "22 nF", "109", "–"],
      ],
    },
  },
  conclusion: [
    "The capacitor under test has 0.1 µF with a loss resistance of 100 Ω, so its dissipation factor at 1 kHz is 0.063 and its loss angle is 3.6°.",
    "R3 balanced the capacitance and C4 the loss, almost independently of each other.",
  ],
});
