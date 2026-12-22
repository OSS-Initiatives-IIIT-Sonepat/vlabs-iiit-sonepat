import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

/*
 * MOSFET Common Source Amplifier — progressive 2D schematics.
 *
 * Circuit topology:
 *
 *                     ┌── RD ──(A ID)───────────────┐ +
 *                     │                             │
 *   Vin ── Cin ──┬── G┤ M1   D ── Cout ──┬── Vout   VDD
 *                RG   │ S                RL         │ −
 *                VGG  │                  │          │
 *   ─────────────┴────┴──────── GND ─────┴──────────┘
 *
 *   VGG biases the gate through RG; Cin / Cout couple the AC signal.
 */

const W = 500;
const H = 352;

// ── Symbols ───────────────────────────────────────────────────
const vdd = (highlight?: boolean): SchematicElement => ({
  type: "vsource",
  id: "VDD",
  x: 470,
  y: 160,
  label: "VDD",
  value: "10 V",
  highlight,
});
const m1 = (highlight?: boolean): SchematicElement => ({
  type: "n-mosfet",
  id: "M1",
  x: 240,
  y: 155,
  label: "2N7000",
  highlight,
});
const rd = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "RD",
  x: 250,
  y: 70,
  rotation: 90,
  label: "RD",
  value: "1 kΩ",
  highlight,
});
const amId = (highlight?: boolean): SchematicElement => ({
  type: "ammeter",
  id: "AM_D",
  x: 340,
  y: 40,
  rotation: 90,
  label: "ID",
  highlight,
});
const rg = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "RG",
  x: 155,
  y: 185,
  rotation: 90,
  label: "RG",
  value: "100 kΩ",
  highlight,
});
const vgg = (value: string, highlight?: boolean): SchematicElement => ({
  type: "vsource",
  id: "VGG",
  x: 155,
  y: 255,
  label: "VGG",
  value,
  highlight,
});
const cin = (highlight?: boolean): SchematicElement => ({
  type: "capacitor",
  id: "CIN",
  x: 105,
  y: 155,
  label: "Cin",
  value: "1 µF",
  highlight,
});
const vin = (highlight?: boolean): SchematicElement => ({
  type: "acsource",
  id: "VIN",
  x: 70,
  y: 215,
  label: "Vin",
  value: "100 mVpp",
  highlight,
});
const cout = (highlight?: boolean): SchematicElement => ({
  type: "capacitor",
  id: "COUT",
  x: 320,
  y: 115,
  label: "Cout",
  value: "1 µF",
  highlight,
});
const rl = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "RL",
  x: 390,
  y: 170,
  rotation: 90,
  label: "RL",
  value: "10 kΩ",
  highlight,
});
const gnd: SchematicElement = { type: "ground", id: "GND", x: 320, y: 300 };

// ── Wires ─────────────────────────────────────────────────────
const wireTop: SchematicElement = {
  type: "wire",
  id: "w_top",
  points: [
    { x: 470, y: 130 },
    { x: 470, y: 40 },
    { x: 250, y: 40 },
  ],
};
const wireTopVdd: SchematicElement = {
  type: "wire",
  id: "w_top_vdd",
  points: [
    { x: 470, y: 130 },
    { x: 470, y: 40 },
    { x: 364, y: 40 },
  ],
};
const wireTopRd: SchematicElement = {
  type: "wire",
  id: "w_top_rd",
  points: [
    { x: 316, y: 40 },
    { x: 250, y: 40 },
  ],
};
const wireVddGnd: SchematicElement = {
  type: "wire",
  id: "w_vdd_gnd",
  points: [
    { x: 470, y: 190 },
    { x: 470, y: 300 },
    { x: 320, y: 300 },
  ],
};
const wireSrcGnd: SchematicElement = {
  type: "wire",
  id: "w_src_gnd",
  points: [
    { x: 250, y: 185 },
    { x: 250, y: 300 },
    { x: 320, y: 300 },
  ],
};
const wireRdDrain: SchematicElement = {
  type: "wire",
  id: "w_rd_drain",
  points: [
    { x: 250, y: 100 },
    { x: 250, y: 125 },
  ],
};
// Gate bias: VGG (+) → RG → gate
const wireGate: SchematicElement = {
  type: "wire",
  id: "w_gate",
  points: [
    { x: 155, y: 155 },
    { x: 216, y: 155 },
  ],
};
const wireRgVgg: SchematicElement = {
  type: "wire",
  id: "w_rg_vgg",
  points: [
    { x: 155, y: 215 },
    { x: 155, y: 225 },
  ],
};
const wireVggGnd: SchematicElement = {
  type: "wire",
  id: "w_vgg_gnd",
  points: [
    { x: 155, y: 285 },
    { x: 155, y: 300 },
    { x: 250, y: 300 },
  ],
};
// AC input: Vin → Cin → gate node
const wireVinCin: SchematicElement = {
  type: "wire",
  id: "w_vin_cin",
  points: [
    { x: 70, y: 185 },
    { x: 70, y: 155 },
    { x: 85, y: 155 },
  ],
};
const wireCinGate: SchematicElement = {
  type: "wire",
  id: "w_cin_gate",
  points: [
    { x: 125, y: 155 },
    { x: 155, y: 155 },
  ],
};
const wireVinGnd: SchematicElement = {
  type: "wire",
  id: "w_vin_gnd",
  points: [
    { x: 70, y: 245 },
    { x: 70, y: 300 },
    { x: 155, y: 300 },
  ],
};
// AC output: drain → Cout → RL
const wireDrainCout: SchematicElement = {
  type: "wire",
  id: "w_drain_cout",
  points: [
    { x: 250, y: 115 },
    { x: 300, y: 115 },
  ],
};
const wireCoutRl: SchematicElement = {
  type: "wire",
  id: "w_cout_rl",
  points: [
    { x: 340, y: 115 },
    { x: 390, y: 115 },
    { x: 390, y: 140 },
  ],
};
const wireRlGnd: SchematicElement = {
  type: "wire",
  id: "w_rl_gnd",
  points: [
    { x: 390, y: 200 },
    { x: 390, y: 300 },
  ],
};
// Voltmeters: gate to ground, drain to ground
const wireVgsTop: SchematicElement = {
  type: "wire",
  id: "w_vgs_top",
  points: [
    { x: 200, y: 155 },
    { x: 200, y: 226 },
  ],
};
const wireVgsBot: SchematicElement = {
  type: "wire",
  id: "w_vgs_bot",
  points: [
    { x: 200, y: 274 },
    { x: 200, y: 300 },
  ],
};
const wireVdsTop: SchematicElement = {
  type: "wire",
  id: "w_vds_top",
  points: [
    { x: 250, y: 115 },
    { x: 290, y: 115 },
    { x: 290, y: 206 },
  ],
};
const wireVdsBot: SchematicElement = {
  type: "wire",
  id: "w_vds_bot",
  points: [
    { x: 290, y: 254 },
    { x: 290, y: 300 },
  ],
};
const wireCh2: SchematicElement = {
  type: "wire",
  id: "w_ch2",
  points: [
    { x: 390, y: 115 },
    { x: 390, y: 96 },
  ],
};

// ── Junctions ─────────────────────────────────────────────────
const juncGnd: SchematicElement = {
  type: "junction",
  id: "j_gnd",
  x: 320,
  y: 300,
};
const juncSrcGnd: SchematicElement = {
  type: "junction",
  id: "j_src_gnd",
  x: 250,
  y: 300,
};
const juncVggGnd: SchematicElement = {
  type: "junction",
  id: "j_vgg_gnd",
  x: 155,
  y: 300,
};
const juncRlGnd: SchematicElement = {
  type: "junction",
  id: "j_rl_gnd",
  x: 390,
  y: 300,
};
const juncGate: SchematicElement = {
  type: "junction",
  id: "j_gate",
  x: 155,
  y: 155,
};
const juncDrain: SchematicElement = {
  type: "junction",
  id: "j_drain",
  x: 250,
  y: 115,
};
const juncVgsTop: SchematicElement = {
  type: "junction",
  id: "j_vgs_top",
  x: 200,
  y: 155,
};
const juncVgsBot: SchematicElement = {
  type: "junction",
  id: "j_vgs_bot",
  x: 200,
  y: 300,
};
const juncVdsTop: SchematicElement = {
  type: "junction",
  id: "j_vds_top",
  x: 290,
  y: 115,
};
const juncVdsBot: SchematicElement = {
  type: "junction",
  id: "j_vds_bot",
  x: 290,
  y: 300,
};
const juncCh2: SchematicElement = {
  type: "junction",
  id: "j_ch2",
  x: 390,
  y: 115,
};

const caption = (id: string, text: string): SchematicElement => ({
  type: "label",
  id,
  x: 250,
  y: 340,
  text,
});

// Supply + MOSFET + drain resistor with the ID ammeter (step 4 onwards).
const drainStage = (
  hl: { rd?: boolean; am?: boolean } = {},
): SchematicElement[] => [
  vdd(),
  wireTopVdd,
  amId(hl.am),
  wireTopRd,
  wireVddGnd,
  gnd,
  juncGnd,
  m1(),
  wireSrcGnd,
  rd(hl.rd),
  wireRdDrain,
];
// Gate bias network (step 5 onwards).
const gateBias = (
  vggValue: string,
  highlight?: boolean,
): SchematicElement[] => [
  { ...wireGate, highlight },
  rg(highlight),
  { ...wireRgVgg, highlight },
  vgg(vggValue, highlight),
  { ...wireVggGnd, highlight },
  juncSrcGnd,
];
/** VGG with only its return connected; its (+) lead waits for RG. */
const gateSupply = (highlight?: boolean): SchematicElement[] => [
  vgg("0-5 V", highlight),
  { ...wireVggGnd, highlight },
  {
    type: "wire",
    id: "w_gnd_link",
    points: [
      { x: 250, y: 300 },
      { x: 320, y: 300 },
    ],
    highlight,
  },
];
const voltmeters = (highlight?: boolean): SchematicElement[] => [
  { type: "voltmeter", id: "VM_GS", x: 200, y: 250, label: "VGS", highlight },
  { ...wireVgsTop, highlight },
  { ...wireVgsBot, highlight },
  juncVgsTop,
  juncVgsBot,
  { type: "voltmeter", id: "VM_DS", x: 290, y: 230, label: "VDS", highlight },
  { ...wireVdsTop, highlight },
  { ...wireVdsBot, highlight },
  juncDrain,
  juncVdsBot,
];

// AC input (step 9) and output (step 10).
const acInput = (highlight?: boolean): SchematicElement[] => [
  vin(highlight),
  { ...wireVinCin, highlight },
  cin(highlight),
  { ...wireCinGate, highlight },
  juncGate,
  { ...wireVinGnd, highlight },
  juncVggGnd,
];
const acOutput = (highlight?: boolean): SchematicElement[] => [
  juncVdsTop,
  { ...wireDrainCout, highlight },
  cout(highlight),
  { ...wireCoutRl, highlight },
  rl(highlight),
  { ...wireRlGnd, highlight },
  juncRlGnd,
];

const topEnd: SchematicElement = {
  type: "junction",
  id: "j_top_end",
  x: 250,
  y: 40,
};
const supplies = (highlight?: boolean): SchematicElement[] => [
  vdd(highlight),
  { ...wireTop, highlight },
  topEnd,
  { ...wireVddGnd, highlight },
  gnd,
  juncGnd,
  ...gateSupply(highlight),
];

const sheet = (...elements: SchematicElement[]): SchematicData => ({
  width: W,
  height: H,
  elements,
});

/** Step 1: The two supplies share the ground rail */
export const step01 = sheet(...supplies(true));

/** Step 2: Insert the MOSFET; nothing is wired to it yet */
export const step02 = sheet(...supplies(), m1(true));

/** Step 3: Source to ground */
export const step03 = sheet(
  ...supplies(),
  m1(),
  { ...wireSrcGnd, highlight: true },
  juncSrcGnd,
  caption("lbl_gnd", "Source to ground (common)"),
);

/** Step 4: Drain resistor RD and the ammeter */
export const step04 = sheet(
  ...drainStage({ rd: true, am: true }),
  ...gateSupply(),
  juncSrcGnd,
);

/** Step 5: Gate bias (VGG through RG) */
export const step05 = sheet(...drainStage(), ...gateBias("0-5 V", true));

/** Step 6: Voltmeters for VGS and VDS */
export const step06 = sheet(
  ...drainStage(),
  ...gateBias("0-5 V"),
  ...voltmeters(true),
);

/** Step 7: DC operating point */
export const step07 = sheet(
  ...drainStage(),
  ...gateBias("3 V", true),
  ...voltmeters(),
  caption("lbl_qpt", "Q-point: VGS = 3 V, ID ≈ 4 mA, VDS ≈ 6 V"),
);

/** Step 8: Vary VGS, observe ID */
export const step08 = sheet(
  ...drainStage({ am: true }),
  ...gateBias("sweep", true),
  ...voltmeters(),
  caption("lbl_sweep", "Sweep VGS 2 → 3.4 V, record ID"),
);

/** Step 9: AC input through Cin */
export const step09 = sheet(
  ...drainStage(),
  ...gateBias("3 V"),
  ...voltmeters(),
  ...acInput(true),
);

/** Step 10: Output through Cout to RL, CRO across RL */
export const step10 = sheet(
  ...drainStage(),
  ...gateBias("3 V"),
  ...voltmeters(),
  ...acInput(),
  ...acOutput(true),
  { ...wireCh2, highlight: true },
  juncCh2,
  {
    type: "probe",
    id: "pr_out",
    x: 390,
    y: 90,
    label: "Vout (CRO)",
    highlight: true,
  },
  caption("lbl_gain", "Av ≈ −8, 180° phase shift"),
);

/** Indexed array */
export const mosfetCommonSourceStepSchematics: SchematicData[] = [
  step01,
  step02,
  step03,
  step04,
  step05,
  step06,
  step07,
  step08,
  step09,
  step10,
];

/** Theory diagram */
export const mosfetCommonSourceTheoryDiagram: SchematicData = step10;
