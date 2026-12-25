import { benchLab } from "@/labs/experiments/bench-lab";
import {
  acSource,
  inductor,
  resistor,
  voltmeter,
  wattmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { box, gnd, line, link, mark, sym } from "@/labs/schematics/draw";

/*
 * 12 V per phase, 50 Hz, star load.
 *   100 Ω:           W1 = W2 = 2.16 W
 *   100 Ω + 0.2 H:   φ = 32.1°, W1 = 0.987 W, W2 = 2.111 W
 *   100 Ω + 1 H:     φ = 72.3°, W1 = −0.162 W, W2 = 0.559 W
 */
const phase = (p: "a" | "b" | "c", x: number, henrys: number, id: string) =>
  inductor(id + p, henrys, `c${x}`);

export const threePhasePowerLab = benchLab({
  id: "three-phase-power",
  title: "Three-Phase Power by the Two-Wattmeter Method",
  description:
    "Two wattmeters measure the whole power of a three-wire star load. With a resistive load they agree; with an inductive one they differ, and one can even read negative.",
  tags: [
    "three phase",
    "two wattmeter",
    "power factor",
    "star load",
    "AC power",
  ],
  aim: "To measure the power of a balanced three-phase star-connected load with two wattmeters, and to find its power factor from the two readings.",
  theory: [
    "In a three-wire system the three line currents add up to zero, so any one line can serve as the return of the other two. Two wattmeters are then enough: their current coils are in lines A and C, and their pressure coils go from these lines to line B. The total power is $P = W_1 + W_2$ for any load, balanced or not, star or delta.",
    "For a balanced load with line voltage $V_L$, line current $I_L$ and phase angle φ (lagging), and phase sequence A-B-C, the readings are $W_1 = V_L I_L \\cos(30^\\circ + \\varphi)$ and $W_2 = V_L I_L \\cos(30^\\circ - \\varphi)$. They add up to $\\sqrt{3}\\,V_L I_L \\cos\\varphi$.",
    "Their difference gives the angle: $$\\tan\\varphi = \\sqrt{3}\\,\\frac{W_2 - W_1}{W_2 + W_1}$$ With a resistive load the readings are equal. At φ = 60° (power factor 0.5) $W_1$ is zero. Beyond 60° it is negative; on a pointer instrument the current coil is then reversed and the reading subtracted.",
    "The source gives 12 V per phase, so $V_L = \\sqrt{3} \\times 12 = 20.8$ V. This low voltage, from an isolating transformer, shows the same behaviour as the mains and is safe on a breadboard.",
  ],
  apparatus: [
    [
      "Three-phase AC supply",
      "12 V per phase, 50 Hz, from an isolating transformer",
    ],
    [
      "Wattmeters",
      "0–5 W, current coil 0.5 A, pressure coil 30 V. Quantity: 2",
    ],
    ["Resistors", "100 Ω, 5 W. Quantity: 3"],
    ["Inductors", "0.2 H (3) and 1 H (3), low resistance"],
    ["AC voltmeter", "0–30 V. Quantity: 1"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  parts: {
    va: { params: { phase: 0, resistance: 0.01 } },
    vb: { params: { phase: -120, resistance: 0.01 } },
    vc: { params: { phase: 120, resistance: 0.01 } },
    vm: { params: { mode: "AC V" } },
  },
  drawing: {
    width: 560,
    height: 320,
    caption: "P = W1 + W2,  tan φ = √3 (W2 − W1) / (W2 + W1)",
    elements: [
      sym("acsource", "va", 80, 80, 90, "", ""),
      sym("acsource", "vb", 80, 160, 90, "", ""),
      sym("acsource", "vc", 80, 240, 90, "", ""),
      line(50, 80, 30, 80, 30, 260),
      line(50, 160, 30, 160),
      line(50, 240, 30, 240),
      gnd(30, 260),
      box("w1", 210, 90, 60, "W1", ["M", "C"], ["L", "V"]),
      line(110, 80, 160, 80),
      line(160, 100, 145, 100, 145, 80),
      line(260, 80, 330, 80),
      line(260, 100, 275, 100, 275, 160),
      box("w2", 210, 230, 60, "", ["C", "M"], ["V", "L"]),
      line(110, 240, 160, 240),
      line(160, 220, 145, 220, 145, 240),
      line(260, 240, 330, 240),
      line(260, 220, 275, 220, 275, 160),
      line(110, 160, 330, 160),
      sym("resistor", "ra", 360, 80, 0, "Ra", "100 Ω"),
      sym("resistor", "rb", 360, 160, 0, "Rb", "100 Ω"),
      sym("resistor", "rc", 360, 240, 0, "Rc", "100 Ω"),
      line(390, 80, 420, 80),
      line(390, 160, 420, 160),
      line(390, 240, 420, 240),
      sym("inductor", "la", 450, 80, 0, "La", "0.2 H"),
      sym("inductor", "lb", 450, 160, 0, "Lb", "0.2 H"),
      sym("inductor", "lc", 450, 240, 0, "Lc", "0.2 H"),
      line(480, 80, 510, 80, 510, 240, 480, 240),
      line(480, 160, 510, 160),
    ],
    swaps: [
      link("ja", 420, 80, 480, 80),
      link("jb", 420, 160, 480, 160),
      link("jc", 420, 240, 480, 240),
      sym("inductor", "ma", 450, 80, 0, "La", "1 H"),
      sym("inductor", "mb", 450, 160, 0, "Lb", "1 H"),
      sym("inductor", "mc", 450, 240, 0, "Lc", "1 H"),
      mark("voltmeter", "vm", 315, 120, ""),
      line(315, 96, 315, 80),
      line(315, 144, 315, 160),
    ],
  },
  steps: [
    {
      label: "Build the star load.",
      body: "Insert three 100 Ω resistors in row b: Ra from column 8 to 11, Rb from 18 to 21 and Rc from 28 to 31. A jumper after each resistor (11 to 14, 21 to 24, 31 to 34) holds the place of an inductor. Join columns 14, 24 and 34: this is the star point. Do not connect it to ground.",
      add: [
        resistor("ra", 100, "b8"),
        resistor("rb", 100, "b18"),
        resistor("rc", 100, "b28"),
        wire("ja", "d11", "d14", "green"),
        wire("jb", "d21", "d24", "green"),
        wire("jc", "d31", "d34", "green"),
        wire("w_s1", "e14", "e24", "blue"),
        wire("w_s2", "a24", "a34", "blue"),
      ],
      highlight: "ra",
      title: "Star Load, 100 Ω per Phase",
      caption: "The star point is left floating",
    },
    {
      label: "Connect the source and the wattmeters.",
      body: "Join the neutrals of the three phase sources to the ground rail. Phase A goes to column 4, phase B straight to Rb (column 18), phase C to column 25. Wattmeter W1 has its current coil from column 4 (M) to Ra (L) and its pressure coil from column 4 (C) to line B (V). W2 is connected in the same way in line C.",
      add: [
        acSource("va", "Phase A", "a4", "-3"),
        acSource("vb", "Phase B", "a18", "-15"),
        acSource("vc", "Phase C", "b26", "-26"),
        wattmeter("w1", "W1", "b4", "a8", "c4", "d18"),
        wattmeter("w2", "W2", "c26", "a28", "d26", "e18"),
      ],
      highlight: "w1",
      title: "Two Wattmeters in Lines A and C",
      caption: "Both pressure coils return to line B",
    },
    {
      label: "Check the line voltage.",
      body: "Set 12 V per phase. A voltmeter from line A to line B shows $\\sqrt{3} \\times 12 = 20.8$ V.",
      add: [voltmeter("vm", "V AB", "c8", "c18")],
      set: {
        va: { voltage: 12 },
        vb: { voltage: 12 },
        vc: { voltage: 12 },
      },
      highlight: "vm",
      title: "Line Voltage",
      caption: "√3 × 12 V = 20.8 V",
      expect: { vm: [20.78, 0.05] },
    },
    {
      label: "Resistive load.",
      body: "Read the wattmeters. Both show 2.16 W, so P = 4.32 W, which is $3 \\times 12^2/100$. Equal readings mean φ = 0 and a power factor of 1.",
      highlight: "w1",
      title: "Resistive Load",
      caption: "W1 = W2 = 2.16 W",
      expect: { w1: [2.16, 0.01], w2: [2.16, 0.01] },
    },
    {
      label: "Inductive load.",
      body: "Replace the three jumpers by inductors of 0.2 H. W1 falls to 0.99 W and W2 stays at 2.11 W: P = 3.10 W. Then $\\tan\\varphi = \\sqrt{3}\\,(2.11 - 0.99)/3.10 = 0.628$, φ = 32° and the power factor is 0.85.",
      drop: ["ja", "jb", "jc"],
      add: [
        phase("a", 11, 0.2, "l"),
        phase("b", 21, 0.2, "l"),
        phase("c", 31, 0.2, "l"),
      ],
      highlight: "la",
      title: "100 Ω and 0.2 H per Phase",
      caption: "W1 = 0.99 W, W2 = 2.11 W, cos φ = 0.85",
      expect: { w1: [0.987, 0.01], w2: [2.111, 0.015] },
    },
    {
      label: "Strongly inductive load.",
      body: "Replace the inductors by 1 H. W1 now reads −0.16 W and W2 reads 0.56 W: P = 0.40 W. φ is 72°, beyond 60°, so one wattmeter is negative. The power factor is only 0.30.",
      drop: ["la", "lb", "lc"],
      add: [
        phase("a", 11, 1, "m"),
        phase("b", 21, 1, "m"),
        phase("c", 31, 1, "m"),
      ],
      highlight: "ma",
      title: "100 Ω and 1 H per Phase",
      caption: "W1 = −0.16 W, W2 = 0.56 W, cos φ = 0.30",
      expect: { w1: [-0.162, 0.006], w2: [0.559, 0.008] },
    },
  ],
  observations: {
    paragraphs: ["Phase voltage 12 V, line voltage 20.8 V, 50 Hz."],
    table: {
      headers: [
        "Load per phase",
        "W1 (W)",
        "W2 (W)",
        "P (W)",
        "φ",
        "cos φ",
        "3·I²·R (W)",
      ],
      rows: [
        ["100 Ω", "2.16", "2.16", "4.32", "0°", "1.00", "4.32"],
        ["100 Ω + 0.2 H", "0.987", "2.111", "3.10", "32.1°", "0.85", "3.10"],
        ["100 Ω + 1 H", "−0.162", "0.559", "0.398", "72.3°", "0.30", "0.398"],
      ],
    },
  },
  conclusion: [
    "The sum of two wattmeter readings gave the total power of the three-phase load in every case, equal to the $3I^2R$ lost in the resistors.",
    "The readings were equal for a resistive load and moved apart as the load became inductive. Above 60° one of them was negative. The power factor follows from the two readings alone.",
  ],
});
