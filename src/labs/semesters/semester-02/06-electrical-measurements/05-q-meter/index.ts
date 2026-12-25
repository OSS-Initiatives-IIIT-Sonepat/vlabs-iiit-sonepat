import { benchLab } from "@/labs/experiments/bench-lab";
import {
  capacitor,
  generator,
  inductor,
  resistor,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, mark, sym } from "@/labs/schematics/draw";

/*
 * L = 100 mH, R = 20 Ω, 1 kHz, 0.1 V peak = 70.7 mV RMS: C0 = 253.3 nF, Q = 31.4
 */
export const qMeterLab = benchLab({
  id: "q-meter",
  title: "Q-Meter: Quality Factor of a Coil",
  description:
    "Tune a coil to resonance with a capacitor. The voltage across it grows to 2.22 V from a 71 mV source, so Q = 31.",
  tags: ["q meter", "quality factor", "resonance", "inductance", "bandwidth"],
  aim: "To measure the quality factor, the inductance and the resistance of a coil with the Q-meter method, and to check Q from the width of the resonance.",
  theory: [
    "A Q-meter is a series resonant circuit. An oscillator puts a small, known voltage E into a loop made of the coil under test ($L_x$, $R_x$) and a calibrated variable capacitor C. A voltmeter that draws no current reads the voltage across C.",
    "At resonance the two reactances cancel, $\\omega L_x = 1/\\omega C_0$, and only $R_x$ limits the current: $I = E/R_x$. The voltage across the capacitor is then $$\\boxed{V_C = \\frac{I}{\\omega C_0} = E\\,\\frac{\\omega L_x}{R_x} = QE}$$ With E fixed, the voltmeter can be marked directly in Q.",
    "The setting of C at resonance gives the inductance, $L_x = 1/(\\omega^2C_0)$, and then $R_x = \\omega L_x/Q$.",
    "Q can also be found from the width of the resonance. If the voltage falls to 0.707 of its peak at the capacitances $C_1$ and $C_2$ on either side, $$Q = \\frac{2C_0}{C_2 - C_1}$$ Commercial Q-meters work from 50 kHz to 50 MHz. At 1 kHz the same method is easy to follow and needs no special wiring.",
  ],
  apparatus: [
    [
      "Oscillator",
      "1 kHz, 0.1 V peak, very low output resistance. Quantity: 1",
    ],
    ["Decade capacitor", "1 nF to 1 µF. Quantity: 1"],
    ["Electronic AC voltmeter", "10 MΩ input. Quantity: 1"],
    ["Coils under test", "About 0.1 H, with 20 Ω and 50 Ω resistance"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  parts: {
    fg: { params: { resistance: 0.1 } },
    vm: { params: { mode: "AC V" } },
  },
  drawing: {
    width: 460,
    height: 260,
    caption: "At resonance VC = Q·E",
    elements: [
      sym("acsource", "fg", 70, 145, 0, "E", ""),
      line(70, 115, 70, 80, 90, 80),
      sym("inductor", "lx", 120, 80, 0, "Lx", "100 mH"),
      line(150, 80, 170, 80),
      sym("resistor", "rx", 200, 80, 0, "Rx", "20 Ω"),
      line(230, 80, 370, 80, 370, 121),
      sym("capacitor", "c0", 290, 145, 90, "C", "253.3 nF"),
      line(290, 80, 290, 125),
      line(290, 165, 290, 210),
      mark("voltmeter", "vm", 370, 145, "VC"),
      line(370, 169, 370, 210, 70, 210, 70, 175),
      gnd(180, 210),
    ],
    swaps: [
      sym("capacitor", "ca", 290, 145, 90, "C", "220 nF"),
      sym("capacitor", "c1", 290, 145, 90, "C", "245.4 nF"),
      sym("capacitor", "c2", 290, 145, 90, "C", "261.6 nF"),
      sym("resistor", "rx2", 200, 80, 0, "Rx", "50 Ω"),
    ],
  },
  steps: [
    {
      label: "Build the resonant circuit.",
      body: "Put the coil, drawn as Lx and its resistance Rx, from column 5 to column 11, and the variable capacitor between columns 11 and 12 with column 12 to ground. Connect the voltmeter across the capacitor. Start with C = 220 nF.",
      add: [
        inductor("lx", 0.1, "b5"),
        resistor("rx", 20, "c8"),
        capacitor("ca", 0.22, "b11"),
        wire("w_c", "a12", "-12", "black"),
        voltmeter("vm", "VC", "d11", "-15"),
      ],
      highlight: "lx",
      title: "Coil and Capacitor in Series",
      caption: "The voltmeter reads the voltage of C",
    },
    {
      label: "Apply a small known voltage.",
      body: "Connect the oscillator and set 1 kHz, 0.1 V peak: E = 70.7 mV RMS. The voltmeter shows 526 mV, already seven times E, though the circuit is not yet tuned.",
      add: [generator("fg", "a5", "-3")],
      set: { fg: { frequency: 1000, amplitude: 0.1 } },
      highlight: "vm",
      title: "Below Resonance: C = 220 nF",
      caption: "VC = 526 mV",
      expect: { vm: [0.526, 0.012] },
    },
    {
      label: "Tune to resonance.",
      body: "Raise C until the voltage is highest. This is at 253.3 nF, with 2.21 V. $Q = 2.21/0.0707 = 31$, $L_x = 1/(\\omega^2C_0) = 100$ mH and $R_x = 628/31.4 = 20$ Ω.",
      drop: ["ca"],
      add: [capacitor("c0", 0.2533, "b11")],
      highlight: "c0",
      title: "Resonance: C0 = 253.3 nF",
      caption: "VC = 2.21 V, Q = 31",
      expect: { vm: [2.21, 0.05] },
    },
    {
      label: "Find the lower half-power point.",
      body: "Lower C until the voltage is about 0.7 of the peak. This is at C1 = 245.4 nF, with 1.6 V.",
      drop: ["c0"],
      add: [capacitor("c1", 0.2454, "b11")],
      highlight: "c1",
      title: "C1 = 245.4 nF",
      caption: "VC = 1.6 V, about 0.7 of the peak",
      expect: { vm: [1.6, 0.04] },
    },
    {
      label: "Find the upper half-power point.",
      body: "Raise C beyond resonance to C2 = 261.6 nF, where the voltage is 1.5 V. The width gives $Q = 2 \\times 253.3/(261.6 - 245.4) = 31$, the same as before.",
      drop: ["c1"],
      add: [capacitor("c2", 0.2616, "b11")],
      highlight: "c2",
      title: "C2 = 261.6 nF",
      caption: "Q = 2·C0 / (C2 − C1) = 31",
      expect: { vm: [1.52, 0.04] },
    },
    {
      label: "Test a poorer coil.",
      body: "Go back to 253.3 nF and take a coil with the same inductance but a resistance of 50 Ω. The resonance is at the same place, but the voltage is only 0.89 V: Q = 12.6.",
      drop: ["c2", "rx"],
      add: [capacitor("c0", 0.2533, "b11"), resistor("rx2", 50, "c8")],
      highlight: "rx2",
      title: "Coil with Rx = 50 Ω",
      caption: "VC = 0.89 V, Q = 12.6",
      expect: { vm: [0.886, 0.02] },
    },
  ],
  observations: {
    paragraphs: ["E = 70.7 mV RMS, f = 1 kHz."],
    table: {
      headers: ["Coil", "C (nF)", "VC (V)", "VC / E", "Meaning"],
      rows: [
        ["20 Ω", "220", "0.526", "7.4", "Below resonance"],
        ["20 Ω", "245.4", "1.6", "23", "About 0.7 of the peak"],
        ["20 Ω", "253.3", "2.21", "31", "Resonance: Q"],
        ["20 Ω", "261.6", "1.5", "21", "About 0.7 of the peak"],
        ["50 Ω", "253.3", "0.89", "12.6", "Resonance: Q"],
      ],
    },
  },
  conclusion: [
    "The coil has Q = 31 at 1 kHz, an inductance of 100 mH and a resistance of 20 Ω. The rise of the voltage and the width of the resonance gave the same Q.",
    "A coil with more resistance had a lower and wider resonance. The result includes the small losses of the oscillator and of the capacitor, so a Q-meter always reads slightly low.",
  ],
});
