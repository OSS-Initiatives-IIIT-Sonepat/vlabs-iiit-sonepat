import { benchLab } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  capacitor,
  generator,
  supply,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, link, mark, sym } from "@/labs/schematics/draw";

/* 5 V peak = 3.536 V RMS behind 50 Ω: I = 3.536 / √(50² + X²), X = 1592 Ω at 1 kHz */
export const familiarisationCapacitorLab = benchLab({
  id: "familiarisation-capacitor",
  title: "Familiarisation with Capacitors",
  description:
    "A capacitor blocks DC and passes AC. Measure its current, and see how it changes with frequency, in parallel and in series.",
  tags: ["capacitor", "reactance", "series", "parallel", "dielectric"],
  aim: "To study how a capacitor behaves with DC and with AC, to find its value from the current, and to verify the rules for series and parallel connection.",
  theory: [
    "A capacitor consists of two conducting plates with an insulator, the dielectric, between them. It stores the charge $Q = CV$ and the energy $\\tfrac12 CV^2$. Common types are ceramic and film capacitors (picofarads to microfarads, no polarity) and electrolytic capacitors (1 µF and more, with a marked − lead that must go to the lower voltage).",
    "Small capacitors carry a three-digit code in picofarads: 104 means 10 followed by four zeros, 100 000 pF = 0.1 µF. The code 473 is 47 nF, and 222 is 2.2 nF.",
    "A current flows only while the voltage changes: $i = C\\,dv/dt$. With DC the current stops as soon as the capacitor is charged. With AC it flows all the time, and the capacitor acts like a resistance, the reactance $$\\boxed{X_C = \\frac{1}{2\\pi fC}}$$ At 1 kHz, 0.1 µF has 1592 Ω.",
    "In parallel the plate areas add, and so do the capacitances: $C_p = C_1 + C_2$. In series the same charge is on both, and the result is smaller: $$\\boxed{C_s = \\frac{C_1C_2}{C_1 + C_2}}$$ This is the opposite of the rule for resistors.",
  ],
  apparatus: [
    ["Film capacitors", "0.1 µF (code 104). Quantity: 2"],
    [
      "Function generator",
      "Sine wave, 1 and 2 kHz, 5 V peak, 50 Ω. Quantity: 1",
    ],
    ["DC power supply", "5 V. Quantity: 1"],
    ["Ammeter", "DC and AC, 0–20 mA. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  drawing: {
    width: 420,
    height: 300,
    caption: "C = I / (2πf·V)",
    elements: [
      sym("acsource", "fg", 70, 150, 0, "", ""),
      line(70, 120, 70, 90),
      link("fg", 70, 90, 176, 90),
      mark("ammeter", "am", 200, 90, "I", -90),
      line(224, 90, 280, 90, 280, 110),
      sym("capacitor", "x1", 280, 130, 90, "C1", "0.1 µF"),
      link("w_g1", 280, 150, 280, 240),
      line(70, 180, 70, 240, 370, 240),
      gnd(150, 240),
    ],
    swaps: [
      sym("vsource", "psu", 70, 150, 0, "", ""),
      link("psu", 70, 90, 176, 90),
      link("x2p", 280, 90, 370, 90, 370, 110),
      sym("capacitor", "x2p", 370, 130, 90, "C2", "0.1 µF"),
      link("x2p", 370, 150, 370, 240),
      link("x2s", 280, 150, 280, 180),
      sym("capacitor", "x2s", 280, 200, 90, "C2", "0.1 µF"),
      link("w_g2", 280, 220, 280, 240),
    ],
  },
  steps: [
    {
      label: "Place the capacitor.",
      body: "Take a film capacitor marked 104: 0.1 µF. It has no polarity. Put it in columns 5 and 6 and take column 6 to ground.",
      add: [capacitor("x1", 0.1, "b5"), wire("w_g1", "a6", "-6", "black")],
      highlight: "x1",
      title: "Capacitor of 0.1 µF",
      caption: "104 = 10 × 10⁴ pF = 0.1 µF",
    },
    {
      label: "Try DC first.",
      body: "Connect a 5 V DC supply through the ammeter. The ammeter shows 0: the capacitor has charged to 5 V, and no more current flows.",
      add: [
        supply("psu", "5 V DC", "a2", "-2"),
        ammeter("am", "I", "b2", "a5"),
      ],
      set: { psu: { voltage: 5 } },
      highlight: "am",
      title: "DC: No Current",
      caption: "A charged capacitor blocks DC",
      expect: { am: [0, 0.00001] },
    },
    {
      label: "Change to AC.",
      body: "Replace the DC supply by the generator, a sine wave of 1 kHz and 5 V peak (3.54 V RMS), and set the ammeter to AC. It reads 2.22 mA. The reactance is 3.54 V / 2.22 mA = 1.59 kΩ, which gives C = 0.1 µF.",
      drop: ["psu"],
      add: [generator("fg", "a2", "-2")],
      set: {
        fg: { frequency: 1000, amplitude: 5 },
        am: { mode: "AC A" },
      },
      highlight: "fg",
      title: "AC, 1 kHz",
      caption: "I = 2.22 mA, X = 1.59 kΩ",
      expect: { am: 0.0022204 },
    },
    {
      label: "Double the frequency.",
      body: "Set 2 kHz. The current doubles to 4.43 mA: the reactance of a capacitor falls with the frequency.",
      set: { fg: { frequency: 2000 } },
      highlight: "fg",
      title: "AC, 2 kHz",
      caption: "I = 4.43 mA",
      expect: { am: 0.004434 },
    },
    {
      label: "Connect two in parallel.",
      body: "Go back to 1 kHz and put a second capacitor of the same value next to the first. The current is 4.43 mA, twice as large: together they have 0.2 µF.",
      add: [capacitor("x2p", 0.1, "c5")],
      set: { fg: { frequency: 1000 } },
      highlight: "x2p",
      title: "Two in Parallel",
      caption: "I = 4.43 mA: C = 0.2 µF",
      expect: { am: 0.004434 },
    },
    {
      label: "Connect two in series.",
      body: "Move the second capacitor to columns 6 and 7, and take column 7 to ground in place of column 6. The current is 1.11 mA, half of the first value: together they have 0.05 µF.",
      drop: ["x2p", "w_g1"],
      add: [capacitor("x2s", 0.1, "c6"), wire("w_g2", "a7", "-7", "black")],
      highlight: "x2s",
      title: "Two in Series",
      caption: "I = 1.11 mA: C = 0.05 µF",
      expect: { am: 0.0011106 },
    },
  ],
  observations: {
    paragraphs: ["Voltage: 3.54 V RMS from 50 Ω."],
    table: {
      headers: ["Connection", "Frequency", "Current (mA)", "C"],
      rows: [
        ["One capacitor", "DC", "0", "–"],
        ["One capacitor", "1 kHz", "2.22", "0.1 µF"],
        ["One capacitor", "2 kHz", "4.43", "0.1 µF"],
        ["Two in parallel", "1 kHz", "4.43", "0.2 µF"],
        ["Two in series", "1 kHz", "1.11", "0.05 µF"],
      ],
    },
  },
  conclusion: [
    "The capacitor blocked DC and let AC through, the better the higher the frequency. Its value found from the current is 0.1 µF.",
    "Two equal capacitors gave twice the capacitance in parallel and half of it in series, the opposite of resistors.",
  ],
});
