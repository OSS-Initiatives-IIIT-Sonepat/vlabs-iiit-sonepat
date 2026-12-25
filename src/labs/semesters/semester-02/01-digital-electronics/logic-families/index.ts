import { benchLab, type BenchLabStep } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  diode,
  resistor,
  supply,
  transistor,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { type SchematicElement } from "@/labs/CircuitSchematic";
import { gnd, line, link, mark, sym } from "@/labs/schematics/draw";

/*
 * Four inverters built from single transistors, one after the other on the
 * same board. The input is always column 3, the output column 28, and the
 * lower + rail is the supply behind the ammeter.
 */
const load = [resistor("rl", 1000, "b28"), wire("w_rl", "a31", "-31", "black")];
const unload = { drop: ["rl", "w_rl"] };

const RTL = [
  resistor("rtl_rb", 10000, "c3"),
  transistor("rtl_q", "npn-bjt", "b6"),
  wire("rtl_e", "a7", "-7", "black"),
  wire("rtl_c", "e5", "f5", "yellow"),
  resistor("rtl_rc", 1000, "h5"),
  wire("rtl_v", "j8", "b+8", "red"),
  wire("rtl_o", "g5", "a28", "green"),
];
const DTL = [
  resistor("dtl_r1", 4700, "d5"),
  wire("dtl_v1", "a5", "b+5", "red"),
  diode("dtl_d1", "b8"),
  wire("dtl_in", "a11", "b3", "blue"),
  wire("dtl_p", "e8", "f8", "yellow"),
  diode("dtl_d2", "g8"),
  diode("dtl_d3", "h11"),
  resistor("dtl_rb", 10000, "g14"),
  wire("dtl_rbg", "j17", "b-17", "black"),
  transistor("dtl_q", "npn-bjt", "i14"),
  wire("dtl_e", "j15", "b-15", "black"),
  wire("dtl_c", "f13", "e13", "yellow"),
  resistor("dtl_rc", 2200, "c13"),
  wire("dtl_v2", "a16", "b+16", "red"),
  wire("dtl_o", "a13", "a28", "green"),
];
const TTL = [
  transistor("ttl_q1", "npn-bjt", "c7"),
  wire("ttl_in", "b8", "b3", "blue"),
  resistor("ttl_r1", 4000, "d7"),
  wire("ttl_v1", "a10", "b+10", "red"),
  wire("ttl_b2", "e6", "f6", "yellow"),
  transistor("ttl_q2", "npn-bjt", "h6"),
  resistor("ttl_r2", 1600, "i5"),
  wire("ttl_v2", "j8", "b+8", "red"),
  resistor("ttl_r3", 1000, "g7"),
  wire("ttl_g3", "j10", "b-10", "black"),
  wire("ttl_b3", "f5", "f14", "yellow"),
  transistor("ttl_q3", "npn-bjt", "h14"),
  resistor("ttl_r4", 130, "i13"),
  wire("ttl_v3", "j16", "b+16", "red"),
  diode("ttl_d", "g15"),
  wire("ttl_b4", "f7", "f19", "yellow"),
  transistor("ttl_q4", "npn-bjt", "h19"),
  wire("ttl_e4", "j20", "b-20", "black"),
  wire("ttl_o", "i18", "a28", "green"),
];
const CMOS = [
  transistor("mos_p", "p-mosfet", "c7"),
  transistor("mos_n", "n-mosfet", "h7"),
  wire("mos_g", "e7", "f7", "blue"),
  wire("mos_d", "e8", "f8", "green"),
  wire("mos_in", "b3", "b7", "blue"),
  wire("mos_v", "a6", "b+6", "red"),
  wire("mos_s", "j6", "b-6", "black"),
  wire("mos_o", "a8", "a28", "green"),
];

const ids = (parts: { id: string }[]) => parts.map((p) => p.id);

type Reading = [vo: number, icc: number, tolerance: [number, number]];
/** The same four measurements on every gate. */
const family = (
  name: string,
  parts: BenchLabStep["add"] & object,
  before: { id: string }[],
  build: string,
  texts: { high: string; low: string; two: string; load: string },
  values: { high: Reading; low: Reading; two: Reading; load: Reading },
): BenchLabStep[] => {
  const expect = ([vo, icc, [dv, di]]: Reading): BenchLabStep["expect"] => ({
    vo: [vo, dv],
    icc: [icc, di],
  });
  return [
    {
      label: `Build the ${name} inverter.`,
      body: `${build} Set the input to 0 V. ${texts.high}`,
      drop: ids(before),
      add: parts,
      set: { vcc: { voltage: 5 }, vin: { voltage: 0 } },
      title: `${name}: Input 0 V`,
      caption: "Output HIGH, no load",
      expect: expect(values.high),
    },
    {
      label: `Load the ${name} output.`,
      body: `Connect 1 kΩ from the output to ground. ${texts.load}`,
      add: load,
      highlight: "rl",
      title: `${name}: Output HIGH with 1 kΩ Load`,
      caption: "How much current can the output give?",
      expect: expect(values.load),
    },
    {
      label: `Set the ${name} input HIGH.`,
      body: `Take the load off and set the input to 5 V. ${texts.low}`,
      ...unload,
      set: { vin: { voltage: 5 } },
      highlight: "vo",
      title: `${name}: Input 5 V`,
      caption: "Output LOW",
      expect: expect(values.low),
    },
    {
      label: `Give the ${name} gate a weak HIGH.`,
      body: `Set the input to 2 V, the lowest voltage that TTL must accept as HIGH. ${texts.two}`,
      set: { vin: { voltage: 2 } },
      highlight: "vin",
      title: `${name}: Input 2 V`,
      caption: "Is 2 V a HIGH?",
      expect: expect(values.two),
    },
  ];
};

const vertical = (
  id: string,
  x: number,
  y: number,
  label: string,
  value: string,
) => sym("resistor", id, x, y, 90, label, value);

const COMMON: SchematicElement[] = [
  sym("vsource", "vcc", 50, 200, 0, "", ""),
  line(50, 170, 50, 60, 76, 60),
  mark("ammeter", "icc", 100, 60, "ICC", -90),
  line(124, 60, 380, 60),
  line(50, 230, 50, 340, 490, 340),
  gnd(100, 340),
  sym("vsource", "vin", 140, 270, 0, "VI", ""),
  line(140, 300, 140, 340),
  line(140, 240, 140, 200),
  line(400, 200, 490, 200, 490, 246),
  mark("voltmeter", "vo", 490, 270, "VO"),
  line(490, 294, 490, 340),
  sym("resistor", "rl", 440, 270, 90, "RL", "1 kΩ"),
  line(440, 200, 440, 240),
  line(440, 300, 440, 340),
];
const RTL_DRAWN = [
  link("rtl_rb", 140, 200, 190, 200),
  sym("resistor", "rtl_rb", 220, 200, 0, "Rb", "10 kΩ"),
  link("rtl_rb", 250, 200, 280, 200),
  mark("npn-bjt", "rtl_q", 300, 200, "Q"),
  vertical("rtl_rc", 320, 105, "Rc", "1 kΩ"),
  link("rtl_v", 320, 60, 320, 75),
  link("rtl_c", 320, 135, 320, 170),
  link("rtl_e", 320, 230, 320, 340),
  link("rtl_o", 320, 150, 400, 150, 400, 200),
];
const DTL_DRAWN = [
  link("dtl_in", 140, 200, 155, 200),
  mark("diode", "dtl_d1", 175, 200, "D1", 180),
  link("dtl_d1", 195, 200, 210, 200),
  vertical("dtl_r1", 210, 105, "R1", "4.7 kΩ"),
  link("dtl_v1", 210, 60, 210, 75),
  link("dtl_r1", 210, 135, 210, 200),
  link("dtl_p", 210, 200, 220, 200),
  mark("diode", "dtl_d2", 240, 200, "D2"),
  mark("diode", "dtl_d3", 285, 200, "D3"),
  link("dtl_d3", 260, 200, 265, 200),
  link("dtl_q", 305, 200, 330, 200),
  vertical("dtl_rb", 315, 270, "Rb", "10 kΩ"),
  link("dtl_rb", 315, 200, 315, 240),
  link("dtl_rbg", 315, 300, 315, 340),
  mark("npn-bjt", "dtl_q", 350, 200, "Q"),
  vertical("dtl_rc", 370, 105, "Rc", "2.2 kΩ"),
  link("dtl_v2", 370, 60, 370, 75),
  link("dtl_c", 370, 135, 370, 170),
  link("dtl_e", 370, 230, 370, 340),
  link("dtl_o", 370, 155, 400, 155, 400, 200),
];
const TTL_DRAWN = [
  link("ttl_in", 140, 200, 170, 200),
  mark("npn-bjt", "ttl_q1", 200, 180, "", 90),
  vertical("ttl_r1", 200, 105, "R1", "4 kΩ"),
  link("ttl_v1", 200, 60, 200, 75),
  link("ttl_r1", 200, 135, 200, 160),
  link("ttl_b2", 230, 200, 250, 200),
  mark("npn-bjt", "ttl_q2", 270, 200, "Q2"),
  vertical("ttl_r2", 290, 105, "R2", "1.6 kΩ"),
  link("ttl_v2", 290, 60, 290, 75),
  link("ttl_r2", 290, 135, 290, 170),
  vertical("ttl_r3", 290, 290, "R3", "1 kΩ"),
  link("ttl_r3", 290, 230, 290, 260),
  link("ttl_g3", 290, 320, 290, 340),
  link("ttl_b3", 290, 150, 340, 150),
  mark("npn-bjt", "ttl_q3", 360, 150, "Q3"),
  vertical("ttl_r4", 380, 90, "R4", "130 Ω"),
  mark("diode", "ttl_d", 380, 200, "", 90),
  link("ttl_o", 380, 220, 380, 240),
  link("ttl_o", 380, 225, 400, 225, 400, 200),
  mark("npn-bjt", "ttl_q4", 360, 270, "Q4"),
  link("ttl_b4", 290, 245, 325, 245, 325, 270, 340, 270),
  link("ttl_e4", 380, 300, 380, 340),
];
const CMOS_DRAWN = [
  link("mos_in", 140, 200, 240, 200, 240, 230, 286, 230),
  mark("n-mosfet", "mos_n", 310, 230, "2N7000"),
  mark("p-mosfet", "mos_p", 330, 130, "BS250", 180),
  link("mos_v", 320, 60, 320, 100),
  link("mos_g", 240, 200, 240, 180, 372, 180, 372, 130, 354, 130),
  link("mos_d", 320, 160, 320, 200),
  link("mos_s", 320, 260, 320, 340),
  link("mos_o", 320, 190, 400, 190, 400, 200),
];

export const logicFamiliesLab = benchLab({
  id: "logic-families",
  title: "Characteristics of Digital Logic Families",
  description:
    "Build the same inverter in RTL, DTL, TTL and CMOS from single transistors, and compare output levels, drive strength, input level and supply current.",
  tags: [
    "logic families",
    "rtl",
    "dtl",
    "ttl",
    "cmos",
    "noise margin",
    "fan-out",
  ],
  aim: "To build an inverter in each of the logic families RTL, DTL, TTL and CMOS, and to compare their output voltages, their behaviour under load, their input levels and their power consumption.",
  theory: [
    "A logic family is a set of ICs with the same inner circuit and the same voltage levels. The important data are the output levels $V_{OH}$ and $V_{OL}$, the input levels $V_{IH}$ and $V_{IL}$, the supply current, the speed and the fan-out, which is the number of inputs that one output can drive.",
    "The noise margins say how much disturbance a signal may have: $$\\boxed{\\begin{gathered} NM_H = V_{OH} - V_{IH} \\\\[4pt] NM_L = V_{IL} - V_{OL} \\end{gathered}}$$ For TTL the standard values are $V_{OH} = 2.4$ V, $V_{IH} = 2.0$ V, $V_{IL} = 0.8$ V and $V_{OL} = 0.4$ V, so both margins are 0.4 V.",
    "RTL (resistor-transistor logic) is a transistor with a base resistor. It is simple, but it switches at about 0.7 V, and its collector resistor makes the HIGH level fall as soon as current is drawn. DTL (diode-transistor logic) puts diodes before the base. The input must rise to two diode drops more, and the noise margin at LOW is better.",
    "TTL (transistor-transistor logic) replaces the input diodes by a transistor and uses a totem-pole output: Q3 pulls the output up and Q4 pulls it down. Both levels are now driven by a transistor. The HIGH level is about two diode drops below the supply.",
    "CMOS uses a P-channel and an N-channel MOSFET. In both steady states one of them is off, so no current flows from the supply. The output reaches 0 V and 5 V. It switches near half the supply voltage; therefore a TTL HIGH of 2.4 V is not a safe HIGH for a 5 V CMOS input.",
    "Real gates are made on one chip, with faster transistors than those used here. The voltages and currents of the steady states are nearly the same.",
  ],
  apparatus: [
    ["DC power supply", "+5 V, and 0–5 V for the input"],
    ["NPN transistors", "BC547. Quantity: 4"],
    ["MOSFETs", "2N7000 (N-channel) and BS250 (P-channel). Quantity: 1 each"],
    ["Diodes", "1N4148. Quantity: 3"],
    ["Resistors", "130 Ω, 1 kΩ (2), 1.6 kΩ, 2.2 kΩ, 4 kΩ, 4.7 kΩ, 10 kΩ (2)"],
    ["Voltmeter and ammeter", "0–10 V, 0–20 mA"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  drawing: {
    width: 550,
    height: 390,
    caption: "TTL inverter with totem-pole output",
    elements: [...COMMON, ...TTL_DRAWN],
    swaps: [...RTL_DRAWN, ...DTL_DRAWN, ...CMOS_DRAWN],
  },
  steps: [
    {
      label: "Connect the supplies and the meters.",
      body: "Connect the 5 V supply to the upper rails and the ammeter from the upper to the lower + rail. The gates take their current from the lower rail, so the ammeter shows the supply current. The input voltage comes to column 3 from a second supply, and the voltmeter reads the output at column 28.",
      add: [
        supply("vcc", "+5 V", "+1", "-1"),
        ammeter("icc", "Supply current", "+4", "b+4"),
        wire("w_gnd", "-2", "b-2", "black"),
        supply("vin", "VI", "a3", "-3"),
        voltmeter("vo", "VO", "c28", "-29"),
      ],
      title: "Supplies and Meters",
      caption: "The same for all four gates",
    },
    ...family(
      "RTL",
      RTL,
      [],
      "Put 10 kΩ from column 3 to the base of a BC547, 1 kΩ from its collector to the supply, and its emitter to ground.",
      {
        high: "The transistor is off: the output is 5 V and no current flows.",
        load: "The output falls to 2.5 V, half of the supply: Rc and the load form a divider.",
        low: "The transistor is saturated: the output is below 0.1 V, but Rc now takes 5 mA all the time.",
        two: "The output is LOW. RTL switches already near 0.7 V, so a small disturbance on a LOW input can be taken for a HIGH.",
      },
      {
        high: [5, 0, [0.02, 1e-5]],
        load: [2.5, 0.0025, [0.02, 5e-5]],
        low: [0.05, 0.00495, [0.05, 5e-5]],
        two: [0.08, 0.0049, [0.08, 1e-4]],
      },
    ),
    ...family(
      "DTL",
      DTL,
      RTL,
      "Take the RTL gate off. The current through R1 (4.7 kΩ) goes either through D1 to the input, or through D2 and D3 to the base.",
      {
        high: "The current of R1, 0.9 mA, flows out of the input. The transistor is off and the output is 5 V.",
        load: "The output falls to 1.6 V. With Rc = 2.2 kΩ this gate is weaker than the RTL gate.",
        low: "The transistor is saturated and the output is LOW.",
        two: "The output is LOW. The input now switches near 1.4 V, two diode drops, twice as high as in RTL.",
      },
      {
        high: [5, 0.00093, [0.02, 5e-5]],
        load: [1.5625, 0.00249, [0.02, 5e-5]],
        low: [0.05, 0.0029, [0.05, 1e-4]],
        two: [0.05, 0.0029, [0.05, 1e-4]],
      },
    ),
    ...family(
      "TTL",
      TTL,
      DTL,
      "Take the DTL gate off and build the four-transistor gate: Q1 with its emitter as the input, Q2, and the totem pole of Q3, the diode and Q4.",
      {
        high: "Q3 pulls the output up to about 4.2 V, two small junction drops below the supply.",
        load: "The output is still 3.6 V. Q3 gives the current, not a collector resistor, so the level hardly falls.",
        low: "Q4 is saturated and the output is LOW. The gate takes 3.3 mA.",
        two: "The output is LOW. 2 V is a safe HIGH for TTL.",
      },
      {
        high: [4.15, 0.00108, [0.1, 5e-5]],
        load: [3.63, 0.0047, [0.05, 1e-4]],
        low: [0.05, 0.0033, [0.05, 2e-4]],
        two: [0.05, 0.0033, [0.05, 2e-4]],
      },
    ),
    ...family(
      "CMOS",
      CMOS,
      TTL,
      "Take the TTL gate off. Put a BS250 above a 2N7000, with the gates joined and the drains joined.",
      {
        high: "The output is 5 V and the supply current is zero.",
        load: "The output stays at 5 V: the open MOSFET has only a few ohms.",
        low: "The output is 0 V, and again no current flows. A CMOS gate needs power only while it switches.",
        two: "The output is still HIGH! For this gate 2 V is not a HIGH. A TTL output needs a pull-up resistor to drive it.",
      },
      {
        high: [5, 0, [0.02, 1e-5]],
        load: [5, 0.005, [0.05, 1e-4]],
        low: [0, 0, [0.01, 1e-5]],
        two: [5, 0, [0.1, 1e-4]],
      },
    ),
  ],
  observations: {
    paragraphs: ["VCC = 5 V, load 1 kΩ to ground."],
    table: {
      headers: [
        "Family",
        "VOH, no load (V)",
        "VOH, 1 kΩ (V)",
        "VOL (V)",
        "ICC, output LOW (mA)",
        "Input of 2 V is",
      ],
      rows: [
        ["RTL", "5.0", "2.5", "< 0.1", "5.0", "HIGH"],
        ["DTL", "5.0", "1.6", "< 0.1", "2.9", "HIGH"],
        ["TTL", "4.2", "3.6", "< 0.1", "3.3", "HIGH"],
        ["CMOS", "5.0", "5.0", "0.0", "0", "LOW"],
      ],
    },
  },
  conclusion: [
    "RTL and DTL gave a good HIGH level only without a load. The totem pole of the TTL gate and the MOSFETs of the CMOS gate kept it under load.",
    "The gates with bipolar transistors took 3 to 5 mA in the LOW state. The CMOS gate took no current in either state, which is why nearly all ICs today are made in CMOS.",
    "An input of 2 V was HIGH for TTL but not for CMOS. Gates of different families may be joined only if their levels fit.",
  ],
});
