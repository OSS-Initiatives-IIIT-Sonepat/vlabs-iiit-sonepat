import { benchLab } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  supply,
  transistor,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, mark, sym } from "@/labs/schematics/draw";

/*
 * BC547B, VT = 25.85 mV: F = 1.8e-14·e^(V/VT), IC = 2F / (1 + √(1 + 4F/80 mA)),
 * IB = F/290 + 5e-14·e^(V/1.8VT)
 */
export const gummelPlotLab = benchLab({
  id: "gummel-plot",
  title: "Gummel Plot of a BJT",
  description:
    "Sweep VBE of a BC547B with VCB = 0 and read IC and IB over four decades. Their ratio shows the current gain fall off at both low and high current.",
  tags: [
    "gummel plot",
    "bjt",
    "current gain",
    "ideality factor",
    "high injection",
  ],
  aim: "To measure the collector and base currents of an NPN transistor against its base-emitter voltage at $V_{CB} = 0$, to draw the Gummel plot, and to find the ideality factor and the current gain from it.",
  theory: [
    "A Gummel plot shows $\\log I_C$ and $\\log I_B$ against $V_{BE}$ on the same axes. The collector is held at the base voltage ($V_{CB} = 0$), so the collector junction adds no current of its own.",
    "In the middle range both currents are exponential: $$I_C = I_S\\,e^{V_{BE}/V_T}, \\qquad I_B = \\frac{I_S}{\\beta_F}\\,e^{V_{BE}/V_T}$$ with $V_T = kT/q$ = 25.85 mV at 300 K. Both are straight lines with a slope of one decade per 59.5 mV, and their vertical distance is $\\log \\beta$.",
    "At low voltage $I_B$ lies above its line. Recombination in the depletion layer adds a base current that grows as $e^{V_{BE}/nV_T}$ with n close to 2. It does not reach the collector, so β falls.",
    "At high voltage $I_C$ falls below its line. The injected electrons become as many as the holes of the base (high injection), and the slope changes to one decade per 119 mV. β falls again. The ideality factor between two points is $$\\boxed{n = \\frac{V_2 - V_1}{V_T \\ln(I_2/I_1)}}$$",
  ],
  apparatus: [
    ["NPN transistor", "BC547B, TO-92. Quantity: 1"],
    ["DC power supply", "0–1 V, steps of 10 mV. Quantity: 1"],
    ["Digital ammeters", "1 µA to 200 mA ranges. Quantity: 2"],
    ["Digital voltmeter", "0–2 V DC, 1 mV resolution. Quantity: 1"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  parts: { q1: { params: { model: "BC547B" } } },
  drawing: {
    width: 420,
    height: 280,
    caption: "One supply feeds base and collector: VCB = 0",
    elements: [
      sym("vsource", "vbe", 60, 150, 0, "", ""),
      line(60, 120, 60, 70, 176, 70),
      mark("ammeter", "am_c", 200, 70, "IC", -90),
      line(224, 70, 280, 70, 280, 120),
      line(110, 70, 110, 150, 136, 150),
      mark("ammeter", "am_b", 160, 150, "IB", -90),
      line(184, 150, 240, 150),
      mark("npn-bjt", "q1", 260, 150, "BC547B"),
      mark("voltmeter", "vm", 110, 190, "VBE"),
      line(110, 166, 110, 150),
      line(110, 214, 110, 230),
      line(280, 180, 280, 230),
      line(60, 180, 60, 230, 280, 230),
      gnd(180, 230),
    ],
  },
  steps: [
    {
      label: "Place the transistor.",
      body: "Insert the BC547B in row c with the collector in column 14, the base in column 15 and the emitter in column 16. Take the emitter to the ground rail.",
      add: [
        transistor("q1", "npn-bjt", "c15"),
        wire("w_e", "a16", "-16", "black"),
      ],
      highlight: "q1",
      title: "BC547B with Grounded Emitter",
      caption: "Collector, base, emitter: columns 14, 15, 16",
    },
    {
      label: "Connect the supply and the meters.",
      body: "Connect the supply to column 8. Ammeter IC goes from column 8 to the collector and ammeter IB from column 8 to the base, so both are at the same voltage. The voltmeter goes on the supply side of the ammeters: at the base, its own 10 MΩ would take 50 nA and spoil the small readings of $I_B$. Keep the supply at 0 V.",
      add: [
        supply("vbe", "VBE", "a8", "-6"),
        ammeter("am_c", "IC", "b8", "a14"),
        ammeter("am_b", "IB", "c8", "a15"),
        voltmeter("vm", "VBE", "d8", "-20"),
      ],
      highlight: "am_b",
      title: "Two Ammeters, One Supply",
      caption: "Base and collector at the same voltage",
    },
    {
      label: "Low current: VBE = 0.50 V.",
      body: "Set 0.50 V. $I_C$ = 4.5 µA and $I_B$ = 18 nA, so β = 252. The gain is already below its peak, because recombination adds to the base current.",
      set: { vbe: { voltage: 0.5 } },
      highlight: "am_b",
      title: "VBE = 0.50 V",
      caption: "IC = 4.5 µA, IB = 18 nA, β = 252",
      expect: { am_c: [4.52e-6, 0.06e-6], am_b: [17.9e-9, 0.6e-9] },
    },
    {
      label: "Middle range: 0.60 V.",
      body: "Set 0.60 V. $I_C$ = 216 µA and $I_B$ = 0.77 µA: β = 282, its highest value. From 0.50 V the collector current rose 48 times, so $n = 0.1/(0.02585 \\ln 48) = 1.00$.",
      set: { vbe: { voltage: 0.6 } },
      highlight: "am_c",
      title: "VBE = 0.60 V",
      caption: "IC = 216 µA, IB = 0.77 µA, β = 282",
      expect: { am_c: [216e-6, 3e-6], am_b: [0.767e-6, 0.01e-6] },
    },
    {
      label: "Middle range: 0.65 V.",
      body: "Set 0.65 V. $I_C$ = 1.47 mA and $I_B$ = 5.2 µA. β is still 282: the two lines are parallel here.",
      set: { vbe: { voltage: 0.65 } },
      highlight: "am_c",
      title: "VBE = 0.65 V",
      caption: "IC = 1.47 mA, IB = 5.2 µA, β = 282",
      expect: { am_c: [1.47e-3, 0.02e-3], am_b: [5.22e-6, 0.08e-6] },
    },
    {
      label: "High injection begins: 0.70 V.",
      body: "Set 0.70 V. $I_C$ = 9.3 mA and $I_B$ = 36 µA: β = 259. The collector current starts to lag behind its line, which would give 10.4 mA.",
      set: { vbe: { voltage: 0.7 } },
      highlight: "vm",
      title: "VBE = 0.70 V",
      caption: "IC = 9.3 mA, IB = 36 µA, β = 259",
      expect: { am_c: [9.28e-3, 0.12e-3], am_b: [35.9e-6, 0.5e-6] },
    },
    {
      label: "High injection: 0.75 V.",
      body: "Set 0.75 V, and do not leave it on for long. $I_C$ = 45 mA instead of the 72 mA of the straight line, and $I_B$ = 243 µA: β is down to 186.",
      set: { vbe: { voltage: 0.75 } },
      highlight: "vbe",
      title: "VBE = 0.75 V",
      caption: "IC = 45 mA, IB = 243 µA, β = 186",
      expect: { am_c: [45.3e-3, 0.7e-3], am_b: [244e-6, 4e-6] },
    },
  ],
  observations: {
    paragraphs: [
      "Plot both currents on a logarithmic axis against $V_{BE}$. Take the middle points for the straight lines and mark where each current leaves its line.",
    ],
    table: {
      headers: ["VBE (V)", "IC", "IB", "β = IC/IB", "Range"],
      rows: [
        ["0.50", "4.5 µA", "18 nA", "252", "Recombination adds to IB"],
        ["0.60", "216 µA", "0.77 µA", "282", "Ideal, n = 1"],
        ["0.65", "1.47 mA", "5.2 µA", "282", "Ideal, n = 1"],
        ["0.70", "9.3 mA", "36 µA", "259", "High injection begins"],
        ["0.75", "45 mA", "243 µA", "186", "High injection"],
      ],
    },
  },
  conclusion: [
    "In the middle of the Gummel plot both currents followed $e^{V_{BE}/V_T}$ with an ideality factor of 1, and the gain was 282.",
    "The gain fell at both ends for different reasons: recombination raises the base current at low voltage, and high injection holds the collector current back at high voltage. The Gummel plot shows both on one sheet.",
  ],
});
