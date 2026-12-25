import { bridgeLab, C, R, SHORT } from "../_bridge";

/* Cx = Cs·R4/R3 = 0.22 µF, rx = Rs·R3/R4 = 15 Ω */
export const deSautyBridgeLab = bridgeLab({
  id: "de-sauty-bridge",
  title: "Capacitance by De Sauty's Modified Bridge",
  description:
    "The plain De Sauty bridge cannot null a lossy capacitor: 34 mV remain. One small resistor in the standard arm brings it to zero.",
  tags: [
    "de sauty bridge",
    "capacitance",
    "capacitor loss",
    "ac bridge",
    "comparison bridge",
  ],
  aim: "To compare an unknown capacitor with a standard one in De Sauty's bridge, and to show why the modified form is needed when the capacitor has a loss.",
  theory: [
    "De Sauty's bridge is the simplest way to compare two capacitors. The unknown $C_x$ and the standard $C_s$ form the upper arms and the resistors $R_3$ and $R_4$ the lower arms. At balance $$\\boxed{C_x = C_s\\frac{R_4}{R_3}}$$",
    "Each side of the bridge is a capacitor and a resistor in series. Both middle points can have the same voltage only if the phases also agree, and that is true only when both capacitors are free of loss.",
    "A real capacitor has a small series resistance $r_x$. The plain bridge then gives a lowest reading, but no null. The modified bridge adds a small variable resistor $R_s$ in series with the standard capacitor. The balance condition gets a second part: $$r_x = R_s\\frac{R_3}{R_4}$$",
    "The dissipation factor follows as $D = \\omega C_xr_x = \\omega C_sR_s$. The capacitance formula does not change.",
  ],
  apparatus: [
    ["Audio oscillator", "1 kHz, 5 V peak. Quantity: 1"],
    ["Detector", "AC millivoltmeter. Quantity: 1"],
    ["Standard capacitor", "0.1 µF, loss-free. Quantity: 1"],
    ["Standard resistors", "1 kΩ fixed; decade boxes to 10 kΩ and to 100 Ω"],
    ["Capacitor under test", "About 0.2 µF. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  caption: "Cx = Cs·R4 / R3,  rx = Rs·R3 / R4",
  steps: [
    {
      label: "Build the plain De Sauty bridge.",
      body: "On the upper half, put the unknown capacitor, drawn as Cx and its loss rx, followed by R3 = 1 kΩ to ground. On the lower half, put the standard Cs = 0.1 µF followed by R4 = 1 kΩ. A jumper after Cs keeps a place free for Rs.",
      arms: {
        ab: [C("Cx", 0.22), R("rx", 15)],
        bc: [R("R3", 1000)],
        ad: [C("Cs", 0.1), SHORT("w_rs")],
        dc: [R("R4", 1000)],
      },
      highlight: "Cx",
      title: "Plain De Sauty Bridge",
      caption: "Two capacitors against two resistors",
    },
    {
      label: "Connect the source and the detector.",
      body: "Connect the oscillator (1 kHz, 5 V peak) and the detector. It shows 1.31 V.",
      connect: true,
      set: { fg: { frequency: 1000, amplitude: 5 } },
      highlight: "det",
      title: "Out of Balance",
      caption: "Detector 1.31 V",
      expect: { det: [1.309, 0.02] },
    },
    {
      label: "Adjust R4.",
      body: "Raise R4 to 2.2 kΩ. The detector falls to 34 mV and will go no lower, whatever R4 is. So $C_x$ is close to $0.1 \\times 2.2 = 0.22$ µF, but there is no true null.",
      arms: { dc: [R("R4", 2200)] },
      highlight: "R4",
      title: "Lowest Reading, but No Null",
      caption: "Detector 34 mV: the capacitor has a loss",
      expect: { det: [0.0344, 0.003] },
    },
    {
      label: "Add Rs: the modified bridge.",
      body: "Replace the jumper by Rs = 33 Ω. The detector falls to zero. The loss resistance is $r_x = 33 \\times 1000/2200 = 15$ Ω and $D = \\omega C_sR_s = 0.021$.",
      arms: { ad: [C("Cs", 0.1), R("Rs", 33)] },
      highlight: "Rs",
      title: "Balance with Rs = 33 Ω",
      caption: "Cx = 0.22 µF, rx = 15 Ω",
      expect: { det: [0, 0.004] },
    },
    {
      label: "Go past the balance.",
      body: "Raise Rs to 100 Ω. The detector rises to 68 mV: too much resistance is as bad as none.",
      arms: { ad: [C("Cs", 0.1), R("Rs", 100)] },
      highlight: "Rs",
      title: "Rs Too Large",
      caption: "Detector 68 mV",
      expect: { det: [0.068, 0.004] },
    },
  ],
  observations: {
    paragraphs: ["Cs = 0.1 µF, R3 = 1 kΩ, f = 1 kHz."],
    table: {
      headers: ["R4", "Rs", "Detector", "Result"],
      rows: [
        ["1 kΩ", "0", "1.31 V", "–"],
        ["2.2 kΩ", "0", "34 mV", "Cx ≈ 0.22 µF, no null"],
        ["2.2 kΩ", "33 Ω", "0", "Cx = 0.22 µF, rx = 15 Ω"],
        ["2.2 kΩ", "100 Ω", "68 mV", "–"],
      ],
    },
  },
  conclusion: [
    "The capacitor under test has 0.22 µF. The plain bridge found this value but stopped at 34 mV, because the capacitor is not free of loss.",
    "The resistor Rs in the standard arm balanced the loss and gave a true null, with $r_x$ = 15 Ω. This is the use of the modification.",
  ],
});
