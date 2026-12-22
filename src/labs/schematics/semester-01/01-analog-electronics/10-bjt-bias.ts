import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

/*
 * BJT Bias Configurations — progressive 2D schematics.
 *
 * Phase A: Fixed Bias              Phase B: Voltage-Divider Bias
 *   ┌──────┬────────┐                ┌──────┬─────────┐
 *   RB     RC       │                R1     RC        │
 *   │      C        VCC              ├─ B ─ Q          VCC
 *   └─ B ─ Q        │                R2     E         │
 *          E        │                │      RE        │
 *          └─GND────┘                └─GND──┴─────────┘
 */

const W = 680;
const H = 356;

const wire = (
  id: string,
  pts: [number, number][],
  highlight?: boolean,
): SchematicElement => ({
  type: "wire",
  id,
  points: pts.map(([x, y]) => ({ x, y })),
  highlight,
});
const junction = (id: string, x: number, y: number): SchematicElement => ({
  type: "junction",
  id,
  x,
  y,
});
const text = (
  id: string,
  x: number,
  y: number,
  t: string,
): SchematicElement => ({
  type: "label",
  id,
  x,
  y,
  text: t,
});
const resistor = (
  id: string,
  label: string,
  value: string,
  x: number,
  y: number,
  highlight?: boolean,
): SchematicElement => ({
  type: "resistor",
  id,
  x,
  y,
  rotation: 90,
  label,
  value,
  highlight,
});

/*
 * Both halves use the same rows: VCC rail at 40, ammeter 50-98, RC 100-160,
 * transistor at 210 (collector 180, emitter 240), ground rail at 320.
 */

// ── Phase A: fixed bias (left half) ───────────────────────────
const supplyA = (highlight?: boolean): SchematicElement[] => [
  text("lbl_phase_a", 150, 20, "Phase A: Fixed Bias"),
  {
    type: "vsource",
    id: "VCC_A",
    x: 295,
    y: 205,
    label: "VCC",
    value: "12 V",
    highlight,
  },
  wire(
    "w_vcc_a",
    [
      [150, 40],
      [295, 40],
      [295, 175],
    ],
    highlight,
  ),
  wire(
    "w_gnd_a",
    [
      [295, 235],
      [295, 320],
      [150, 320],
    ],
    highlight,
  ),
  { type: "ground", id: "GND_A", x: 150, y: 320 },
];
const ammeterA = (highlight?: boolean): SchematicElement[] => [
  wire(
    "w_am_a",
    [
      [150, 40],
      [150, 50],
    ],
    highlight,
  ),
  { type: "ammeter", id: "IC_A", x: 150, y: 74, label: "IC", highlight },
];
const stageA = (highlight?: boolean): SchematicElement[] => [
  wire(
    "w_vcc_rb",
    [
      [150, 40],
      [60, 40],
      [60, 85],
    ],
    highlight,
  ),
  junction("j_vcc_a", 150, 40),
  resistor("RB", "RB", "470 kΩ", 60, 115, highlight),
  wire(
    "w_rb_base",
    [
      [60, 145],
      [60, 210],
      [110, 210],
    ],
    highlight,
  ),
  { type: "npn-bjt", id: "QA", x: 130, y: 210, label: "BC547", highlight },
  resistor("RC_A", "RC", "4.7 kΩ", 150, 130, highlight),
  wire(
    "w_rc_col_a",
    [
      [150, 160],
      [150, 180],
    ],
    highlight,
  ),
  wire(
    "w_em_gnd_a",
    [
      [150, 240],
      [150, 320],
    ],
    highlight,
  ),
  junction("j_gnd_a", 150, 320),
];
const metersA = (highlight?: boolean): SchematicElement[] => [
  ...ammeterA(highlight),
  wire("w_am_rc_a", [
    [150, 98],
    [150, 100],
  ]),
  { type: "voltmeter", id: "VCE_A", x: 195, y: 210, label: "VCE", highlight },
  wire(
    "w_vm_c_a",
    [
      [150, 170],
      [195, 170],
      [195, 186],
    ],
    highlight,
  ),
  wire(
    "w_vm_e_a",
    [
      [195, 234],
      [195, 250],
      [150, 250],
    ],
    highlight,
  ),
  junction("j_vm_c_a", 150, 170),
  junction("j_vm_e_a", 150, 250),
];

// ── Phase B: voltage-divider bias (right half) ────────────────
const stageB = (highlight?: boolean): SchematicElement[] => [
  text("lbl_phase_b", 480, 20, "Phase B: Voltage-Divider Bias"),
  { type: "vsource", id: "VCC_B", x: 640, y: 205, label: "VCC", value: "12 V" },
  wire(
    "w_vcc_b",
    [
      [380, 85],
      [380, 40],
      [640, 40],
      [640, 175],
    ],
    highlight,
  ),
  wire(
    "w_gnd_b",
    [
      [640, 235],
      [640, 320],
      [380, 320],
      [380, 295],
    ],
    highlight,
  ),
  resistor("R1", "R1", "100 kΩ", 380, 115, highlight),
  wire(
    "w_r1_r2",
    [
      [380, 145],
      [380, 235],
    ],
    highlight,
  ),
  resistor("R2", "R2", "10 kΩ", 380, 265, highlight),
  wire(
    "w_base_b",
    [
      [380, 210],
      [450, 210],
    ],
    highlight,
  ),
  junction("j_base_b", 380, 210),
  { type: "npn-bjt", id: "QB", x: 470, y: 210, label: "BC547", highlight },
  resistor("RC_B", "RC", "4.7 kΩ", 490, 130, highlight),
  wire(
    "w_rc_col_b",
    [
      [490, 160],
      [490, 180],
    ],
    highlight,
  ),
  wire(
    "w_em_re_b",
    [
      [490, 240],
      [490, 256],
    ],
    highlight,
  ),
  resistor("RE", "RE", "1 kΩ", 490, 286, highlight),
  wire(
    "w_re_gnd",
    [
      [490, 316],
      [490, 320],
    ],
    highlight,
  ),
  junction("j_re_b", 490, 320),
  { type: "ground", id: "GND_B", x: 430, y: 320 },
  junction("j_gnd_b", 430, 320),
];
const metersB = (highlight?: boolean): SchematicElement[] => [
  wire(
    "w_am_b",
    [
      [490, 40],
      [490, 50],
    ],
    highlight,
  ),
  junction("j_vcc_b", 490, 40),
  { type: "ammeter", id: "IC_B", x: 490, y: 74, label: "IC", highlight },
  wire("w_am_rc_b", [
    [490, 98],
    [490, 100],
  ]),
  { type: "voltmeter", id: "VCE_B", x: 535, y: 210, label: "VCE", highlight },
  wire(
    "w_vm_c_b",
    [
      [490, 170],
      [535, 170],
      [535, 186],
    ],
    highlight,
  ),
  wire(
    "w_vm_e_b",
    [
      [535, 234],
      [535, 250],
      [490, 250],
    ],
    highlight,
  ),
  junction("j_vm_c_b", 490, 170),
  junction("j_vm_e_b", 490, 250),
];

const sheet = (...elements: SchematicElement[]): SchematicData => ({
  width: W,
  height: H,
  elements,
});

/** Step 1: The supply on the rails */
export const step01 = sheet(...supplyA(true));

/** Step 2: Ammeter from the rail, waiting for RC */
export const step02 = sheet(...supplyA(), ...ammeterA(true));

/** Step 3: Phase A complete, with both meters */
export const step03 = sheet(...supplyA(), ...stageA(true), ...metersA());

/** Step 4: Measure the fixed-bias Q-point */
export const step04 = sheet(
  ...supplyA(),
  ...stageA(),
  ...metersA(true),
  text("lbl_unstable", 150, 350, "IC ≈ 2.5 mA, VCE ≈ 0.1 V: saturated"),
);

/** Step 5: The meters leave Phase A (RC open at the top); build Phase B */
export const step05 = sheet(...supplyA(), ...stageA(), ...stageB(true));

/** Step 6: Meters on Phase B */
export const step06 = sheet(
  ...supplyA(),
  ...stageA(),
  ...stageB(),
  ...metersB(true),
  text("lbl_stable", 480, 350, "IC ≈ 0.44 mA, VCE ≈ 9.5 V: active, stable"),
);

/** Indexed array */
export const bjtBiasStepSchematics: SchematicData[] = [
  step01,
  step02,
  step03,
  step04,
  step05,
  step06,
];

/** Theory diagram: both circuits, each with its meters */
export const bjtBiasTheoryDiagram: SchematicData = sheet(
  ...supplyA(),
  ...stageA(),
  ...metersA(),
  ...stageB(),
  ...metersB(),
);
