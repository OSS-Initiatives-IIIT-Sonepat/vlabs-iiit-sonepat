import { bridgeLab, C, R } from "../_bridge";

/* Cx = Cs·R4/R3 = 47 nF, rx = Rs·R3/R4 = 150 Ω */
export const wienSeriesBridgeLab = bridgeLab({
  id: "wien-series-bridge",
  title: "Capacitance by Wien Series Bridge",
  description:
    "Standard capacitor and variable resistor in series against an unknown 47 nF capacitor with a 150 Ω loss. The balance holds from 1 to 3 kHz.",
  tags: ["wien bridge", "capacitance", "series resistance", "ac bridge", "dissipation factor"],
  aim: "To measure the capacitance and the equivalent series resistance of a capacitor with the Wien series bridge, and to find its dissipation factor at two frequencies.",
  theory: [
    "The Wien series bridge treats the unknown capacitor as $C_x$ in series with a resistance $r_x$, and compares it with a standard capacitor $C_s$ in series with a variable resistor $R_s$. The other two arms are the resistors $R_3$ and $R_4$.",
    "The balance condition $\\left(r_x + \\frac{1}{j\\omega C_x}\\right)R_4 = \\left(R_s + \\frac{1}{j\\omega C_s}\\right)R_3$ splits into $$C_x = C_s\\frac{R_4}{R_3}, \\qquad r_x = R_s\\frac{R_3}{R_4}$$",
    "Since $C_s$ is a fixed standard, $R_4$ is used to balance the capacitance and $R_s$ to balance the resistance. $R_4$ appears in both formulas, so the two are adjusted in turn until the detector reads zero.",
    "The formulas do not contain the frequency. The dissipation factor $D = \\omega C_xr_x$ does: a series resistance matters more at a higher frequency. For a capacitor whose loss is better described by a parallel resistance, the parallel form of the bridge is used.",
  ],
  apparatus: [
    ["Audio oscillator", "1 kHz and 3 kHz, 5 V peak. Quantity: 1"],
    ["Detector", "AC millivoltmeter. Quantity: 1"],
    ["Standard capacitor", "0.1 µF, loss-free. Quantity: 1"],
    ["Standard resistors", "1 kΩ fixed; decade boxes to 1 kΩ and to 100 Ω"],
    ["Capacitor under test", "About 50 nF. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  caption: "Cx = Cs·R4 / R3,  rx = Rs·R3 / R4",
  steps: [
    {
      label: "Build the four arms.",
      body: "On the upper half, put the unknown capacitor, drawn as Cx and rx, followed by R3 = 1 kΩ to ground. On the lower half, put Cs = 0.1 µF in series with Rs = 10 Ω, followed by R4 = 1 kΩ.",
      arms: {
        ab: [C("Cx", 0.047), R("rx", 150)],
        bc: [R("R3", 1000)],
        ad: [C("Cs", 0.1), R("Rs", 10)],
        dc: [R("R4", 1000)],
      },
      highlight: "Cs",
      title: "Four Arms of the Wien Series Bridge",
      caption: "Series against series",
    },
    {
      label: "Connect the source and the detector.",
      body: "Connect the oscillator (1 kHz, 5 V peak) and the detector. It shows 944 mV.",
      connect: true,
      set: { fg: { frequency: 1000, amplitude: 5 } },
      highlight: "det",
      title: "Out of Balance",
      caption: "Detector 944 mV",
      expect: { det: [0.944, 0.015] },
    },
    {
      label: "Adjust R4.",
      body: "Lower R4 to 470 Ω. The detector falls to 36 mV. The capacitance is balanced: $C_x = 0.1 \\times 470/1000 = 47$ nF.",
      arms: { dc: [R("R4", 470)] },
      highlight: "R4",
      title: "R4 = 470 Ω",
      caption: "Detector 36 mV",
      expect: { det: [0.036, 0.003] },
    },
    {
      label: "Raise Rs.",
      body: "Set Rs to 47 Ω. The detector falls to 14 mV.",
      arms: { ad: [C("Cs", 0.1), R("Rs", 47)] },
      highlight: "Rs",
      title: "Rs = 47 Ω",
      caption: "Detector 14 mV",
      expect: { det: [0.0139, 0.002] },
    },
    {
      label: "Find the null.",
      body: "At Rs = 70.5 Ω the detector reads zero. $r_x = 70.5 \\times 1000/470 = 150$ Ω. The dissipation factor at 1 kHz is $2\\pi \\times 1000 \\times 47\\,\\text{nF} \\times 150 = 0.044$.",
      arms: { ad: [C("Cs", 0.1), R("Rs", 70.5)] },
      highlight: "Rs",
      title: "Balance: Rs = 70.5 Ω",
      caption: "Cx = 47 nF, rx = 150 Ω, D = 0.044",
      expect: { det: [0, 0.002] },
    },
    {
      label: "Change the frequency.",
      body: "Set the oscillator to 3 kHz. The bridge is still balanced, so Cx and rx have not changed. The dissipation factor is now three times as large, 0.133.",
      set: { fg: { frequency: 3000 } },
      highlight: "fg",
      title: "Balanced at 3 kHz Too",
      caption: "D = ωCx·rx = 0.133",
      expect: { det: [0, 0.004] },
    },
  ],
  observations: {
    paragraphs: ["Cs = 0.1 µF, R3 = 1 kΩ."],
    table: {
      headers: ["R4", "Rs", "f", "Detector (mV)", "Result"],
      rows: [
        ["1 kΩ", "10 Ω", "1 kHz", "944", "–"],
        ["470 Ω", "10 Ω", "1 kHz", "36", "–"],
        ["470 Ω", "47 Ω", "1 kHz", "14", "–"],
        ["470 Ω", "70.5 Ω", "1 kHz", "0", "Cx = 47 nF, rx = 150 Ω, D = 0.044"],
        ["470 Ω", "70.5 Ω", "3 kHz", "0", "D = 0.133"],
      ],
    },
  },
  conclusion: [
    "The unknown capacitor has 47 nF and an equivalent series resistance of 150 Ω.",
    "The balance did not depend on the frequency, but the dissipation factor grew in proportion to it.",
  ],
});
