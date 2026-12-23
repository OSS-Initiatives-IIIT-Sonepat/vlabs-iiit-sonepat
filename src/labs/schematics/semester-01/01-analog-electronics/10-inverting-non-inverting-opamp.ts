import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

/*
 * Inverting and Non-Inverting Op-Amp Circuits — progressive 2D schematics.
 *
 * Inverting (left):                    Non-Inverting (right):
 *          ┌──── Rf ────┐                 GND─R1─┬──── Rf ────┐
 *   Vin ─ Rin ─┴─(−)     │                       └─(−)         │
 *              ┌─(+) U1 ─┴── Vout       Vin ────────(+) U2 ────┴── Vout
 *             GND
 *
 * Op-amp pins at (x, y): − (x−30, y−12), + (x−30, y+12), out (x+40, y).
 */

const W = 620;
const H = 300;

// ── Inverting amplifier (left half) ───────────────────────────
// U1 at (180,140): − (150,128), + (150,152), out (220,140)
const U1 = { x: 180, y: 140 };
const RIN = { x: 100, y: 128 }; // pins (70,128), (130,128)
const RF_INV = { x: 180, y: 70 }; // pins (150,70), (210,70)
const VIN_I = { x: 50, y: 190 }; // pins (50,160), (50,220)
const GND = { x: 140, y: 250 };

const wireVinRin: SchematicElement = {
  type: "wire",
  id: "w_vin_rin",
  points: [
    { x: 50, y: 160 },
    { x: 50, y: 128 },
    { x: 70, y: 128 },
  ],
};
const wireRinOp: SchematicElement = {
  type: "wire",
  id: "w_rin_op",
  points: [
    { x: 130, y: 128 },
    { x: 150, y: 128 },
  ],
};
const wireOpPlusGnd: SchematicElement = {
  type: "wire",
  id: "w_op_plus_gnd",
  points: [
    { x: 150, y: 152 },
    { x: 140, y: 152 },
    { x: 140, y: 250 },
  ],
};
const wireRfTop: SchematicElement = {
  type: "wire",
  id: "w_rf_top",
  points: [
    { x: 140, y: 128 },
    { x: 140, y: 70 },
    { x: 150, y: 70 },
  ],
};
const wireRfOut: SchematicElement = {
  type: "wire",
  id: "w_rf_out",
  points: [
    { x: 210, y: 70 },
    { x: 240, y: 70 },
    { x: 240, y: 140 },
  ],
};
const wireOutI: SchematicElement = {
  type: "wire",
  id: "w_out_i",
  points: [
    { x: 220, y: 140 },
    { x: 254, y: 140 },
  ],
};
const wireVinGndI: SchematicElement = {
  type: "wire",
  id: "w_vin_gnd_i",
  points: [
    { x: 50, y: 220 },
    { x: 50, y: 250 },
    { x: 140, y: 250 },
  ],
};
const juncInvMinus: SchematicElement = {
  type: "junction",
  id: "j_inv_minus",
  x: 140,
  y: 128,
};
const juncInvOut: SchematicElement = {
  type: "junction",
  id: "j_inv_out",
  x: 240,
  y: 140,
};
const juncGnd: SchematicElement = {
  type: "junction",
  id: "j_gnd",
  x: 140,
  y: 250,
};

const u1 = (label = "LM741", highlight?: boolean): SchematicElement => ({
  type: "op-amp",
  id: "U1",
  ...U1,
  label,
  highlight,
});
const gnd: SchematicElement = { type: "ground", id: "GND", ...GND };
const rin = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "RIN",
  ...RIN,
  label: "Rin",
  value: "10 kΩ",
  highlight,
});
const rfInv = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "RF_INV",
  ...RF_INV,
  label: "Rf",
  value: "100 kΩ",
  highlight,
});
const vinI = (value?: string, highlight?: boolean): SchematicElement => ({
  type: "acsource",
  id: "VIN_I",
  ...VIN_I,
  label: "Vin",
  value,
  highlight,
});
const probeI = (label: string, highlight?: boolean): SchematicElement => ({
  type: "probe",
  id: "pr_out_inv",
  x: 260,
  y: 140,
  label,
  highlight,
});
const titleI = (text: string): SchematicElement => ({
  type: "label",
  id: "lbl_inv",
  x: 150,
  y: 30,
  text,
});

/** The finished inverting amplifier (feedback, input and output). */
const inverting = (
  opts: { u1Label?: string; vin?: string; probe?: string } = {},
): SchematicElement[] => [
  u1(opts.u1Label ?? "U1"),
  gnd,
  wireOpPlusGnd,
  juncGnd,
  rin(),
  wireRinOp,
  juncInvMinus,
  wireRfTop,
  rfInv(),
  wireRfOut,
  juncInvOut,
  wireOutI,
  probeI(opts.probe ?? "Vout"),
  vinI(opts.vin),
  wireVinRin,
  wireVinGndI,
];

// ── Non-inverting amplifier (right half) ──────────────────────
// U2 at (470,140): − (440,128), + (440,152), out (510,140)
const U2 = { x: 470, y: 140 };
const R1_NI = { x: 370, y: 70 }; // pins (340,70), (400,70)
const RF_NI = { x: 470, y: 70 }; // pins (440,70), (500,70)
const VIN_NI = { x: 330, y: 200 }; // pins (330,170), (330,230)

const wireVinPlus: SchematicElement = {
  type: "wire",
  id: "w_vin_plus",
  points: [
    { x: 330, y: 170 },
    { x: 330, y: 152 },
    { x: 440, y: 152 },
  ],
};
const wireVinGndNi: SchematicElement = {
  type: "wire",
  id: "w_vin_gnd_ni",
  points: [
    { x: 330, y: 230 },
    { x: 330, y: 250 },
  ],
};
const wireMinusFb: SchematicElement = {
  type: "wire",
  id: "w_minus_fb",
  points: [
    { x: 440, y: 128 },
    { x: 410, y: 128 },
    { x: 410, y: 70 },
  ],
};
const wireFbRf: SchematicElement = {
  type: "wire",
  id: "w_fb_rf",
  points: [
    { x: 410, y: 70 },
    { x: 440, y: 70 },
  ],
};
const wireR1Fb: SchematicElement = {
  type: "wire",
  id: "w_r1_fb",
  points: [
    { x: 400, y: 70 },
    { x: 410, y: 70 },
  ],
};
const wireR1Gnd: SchematicElement = {
  type: "wire",
  id: "w_r1_gnd",
  points: [
    { x: 340, y: 70 },
    { x: 340, y: 90 },
  ],
};
const wireRfNiOut: SchematicElement = {
  type: "wire",
  id: "w_rf_ni_out",
  points: [
    { x: 500, y: 70 },
    { x: 530, y: 70 },
    { x: 530, y: 140 },
  ],
};
const wireOutNi: SchematicElement = {
  type: "wire",
  id: "w_out_ni",
  points: [
    { x: 510, y: 140 },
    { x: 544, y: 140 },
  ],
};
const juncNiMinus: SchematicElement = {
  type: "junction",
  id: "j_ni_minus",
  x: 410,
  y: 70,
};
const juncNiOut: SchematicElement = {
  type: "junction",
  id: "j_ni_out",
  x: 530,
  y: 140,
};

const u2 = (highlight?: boolean): SchematicElement => ({
  type: "op-amp",
  id: "U2",
  ...U2,
  label: "U2",
  highlight,
});
const vinNi = (highlight?: boolean): SchematicElement => ({
  type: "acsource",
  id: "VIN_NI",
  ...VIN_NI,
  label: "Vin",
  value: "1 Vpp",
  highlight,
});
const r1Ni = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "R1_NI",
  ...R1_NI,
  label: "R1",
  value: "10 kΩ",
  highlight,
});
const rfNi = (value = "100 kΩ", highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "RF_NI",
  ...RF_NI,
  label: "Rf",
  value,
  highlight,
});
const titleNi = (text: string): SchematicElement => ({
  type: "label",
  id: "lbl_ni",
  x: 450,
  y: 30,
  text,
});
const gndNiIn: SchematicElement = {
  type: "ground",
  id: "GND_NI_IN",
  x: 330,
  y: 250,
};
const gndNiR1: SchematicElement = {
  type: "ground",
  id: "GND_NI_R1",
  x: 340,
  y: 90,
};

const niInput = [u2(), vinNi(), wireVinPlus, wireVinGndNi, gndNiIn];
const niR1 = [r1Ni(), wireR1Fb, wireR1Gnd, gndNiR1, wireMinusFb];
/** The finished non-inverting amplifier with output probe. */
const nonInverting = (
  rfValue?: string,
  probe = "Vout",
  highlight?: boolean,
): SchematicElement[] => [
  ...niInput,
  ...niR1,
  wireFbRf,
  juncNiMinus,
  rfNi(rfValue, highlight),
  wireRfNiOut,
  juncNiOut,
  wireOutNi,
  { type: "probe", id: "pr_out_ni", x: 550, y: 140, label: probe },
];

/** Step 1: LM741 pin identification */
export const step01: SchematicData = {
  width: W,
  height: H,
  elements: [
    u1("LM741", true),
    {
      type: "label",
      id: "lbl_pins",
      x: 180,
      y: 190,
      text: "Pin 2: V−  Pin 3: V+  Pin 6: Vout",
    },
    {
      type: "label",
      id: "lbl_pins2",
      x: 180,
      y: 210,
      text: "Pin 4: −VCC  Pin 7: +VCC",
    },
  ],
};

/** Step 2: Dual supply setup */
export const step02: SchematicData = {
  width: W,
  height: H,
  elements: [
    u1(),
    {
      type: "vsource",
      id: "VCC_P",
      x: 300,
      y: 110,
      label: "+VCC",
      value: "12 V",
      highlight: true,
    },
    {
      type: "vsource",
      id: "VCC_N",
      x: 300,
      y: 170,
      label: "−VCC",
      value: "12 V",
      highlight: true,
    },
    { type: "junction", id: "j_mid", x: 300, y: 140 },
    {
      type: "wire",
      id: "w_mid_gnd",
      points: [
        { x: 300, y: 140 },
        { x: 340, y: 140 },
        { x: 340, y: 150 },
      ],
    },
    { type: "ground", id: "GND", x: 340, y: 150 },
    { type: "junction", id: "t_pos", x: 300, y: 80 },
    { type: "junction", id: "t_neg", x: 300, y: 200 },
    { type: "label", id: "lbl_pos", x: 326, y: 83, text: "+12 V" },
    { type: "label", id: "lbl_neg", x: 326, y: 203, text: "−12 V" },
    {
      type: "label",
      id: "lbl_dual",
      x: 300,
      y: 240,
      text: "Dual ±12 V supply",
    },
  ],
};

/** The inverting amplifier without its instruments. */
const invertingParts = (
  rf = "100 kΩ",
  highlight?: boolean,
): SchematicElement[] => [
  u1(),
  gnd,
  wireOpPlusGnd,
  rin(highlight),
  { ...wireRinOp, highlight },
  juncInvMinus,
  { ...wireRfTop, highlight },
  { ...rfInv(highlight), value: rf } as SchematicElement,
  { ...wireRfOut, highlight },
  {
    type: "wire",
    id: "w_out_pin",
    points: [
      { x: 220, y: 140 },
      { x: 240, y: 140 },
    ],
    highlight,
  },
];
const sheet = (...elements: SchematicElement[]): SchematicData => ({
  width: W,
  height: H,
  elements,
});
const note = (id: string, x: number, text: string): SchematicElement => ({
  type: "label",
  id,
  x,
  y: 285,
  text,
});

/** Step 3: Pin 3 to ground; the supply pins are not part of the symbol */
export const step03 = sheet(
  titleI("INVERTING"),
  u1(undefined, true),
  gnd,
  { ...wireOpPlusGnd, highlight: true },
  note("lbl_power", 150, "Pin 7: +12 V   Pin 4: −12 V"),
);

/** Step 4: Rin and Rf */
export const step04 = sheet(
  titleI("INVERTING"),
  ...invertingParts("100 kΩ", true),
);

/** Step 5: Generator and oscilloscope */
export const step05 = sheet(
  titleI("INVERTING"),
  ...inverting({ vin: "0 V" }).map((el) =>
    ["VIN_I", "pr_out_inv", "w_vin_rin", "w_vin_gnd_i", "w_out_i"].includes(
      el.id,
    )
      ? ({ ...el, highlight: true } as SchematicElement)
      : el,
  ),
);

/** Step 6: Measure the gain */
export const step06 = sheet(
  titleI("INVERTING: Av = −Rf/Rin = −10"),
  ...inverting({ vin: "1 Vpp", probe: "10 Vpp" }),
  note("lbl_phase", 150, "180° phase inversion"),
);

/** Step 7: Saturation */
export const step07 = sheet(
  titleI("INVERTING: saturation"),
  ...inverting({ vin: "3 Vpp", probe: "Clipped" }),
  note("lbl_sat", 150, "Output clips at about ±10.5 V"),
);

/** Step 8: Other values of Rf */
export const step08 = sheet(
  titleI("INVERTING: Av = −Rf/Rin"),
  ...inverting({ vin: "1 Vpp" }).map((el) =>
    el.id === "RF_INV"
      ? ({ ...el, value: "47 k, 22 kΩ", highlight: true } as SchematicElement)
      : el,
  ),
);

/** Step 9: The second LM741 */
export const step09 = sheet(
  titleI("INVERTING"),
  ...inverting({ vin: "0 V" }),
  titleNi("NON-INVERTING"),
  u2(true),
  note("lbl_power", 450, "Pin 7: +12 V   Pin 4: −12 V"),
);

/** Step 10: R1 and Rf */
export const step10 = sheet(
  titleI("INVERTING"),
  ...inverting({ vin: "0 V" }),
  titleNi("NON-INVERTING"),
  u2(),
  r1Ni(true),
  { ...wireR1Fb, highlight: true },
  { ...wireR1Gnd, highlight: true },
  gndNiR1,
  { ...wireMinusFb, highlight: true },
  { ...wireFbRf, highlight: true },
  juncNiMinus,
  rfNi("100 kΩ", true),
  { ...wireRfNiOut, highlight: true },
  juncNiOut,
  {
    type: "wire",
    id: "w_out_ni_pin",
    points: [
      { x: 510, y: 140 },
      { x: 530, y: 140 },
    ],
    highlight: true,
  },
);

/** Step 11: Measure the gain */
export const step11 = sheet(
  titleI("INVERTING"),
  ...inverting({ vin: "0 V" }),
  titleNi("NON-INV: Av = 1+Rf/R1 = +11"),
  ...nonInverting("100 kΩ", "11 Vpp"),
  note("lbl_nophase", 450, "No phase inversion"),
);

/** Step 12: Other values of Rf */
export const step12 = sheet(
  titleI("INVERTING"),
  ...inverting({ vin: "0 V" }),
  titleNi("NON-INV: Av = 1+Rf/R1"),
  ...nonInverting("47 k, 22 kΩ", "Vout", true),
);

/** Step 13: Calculate the error */
export const step13 = sheet(
  titleI("INVERTING: Av = −10"),
  ...inverting({ vin: "1 Vpp", probe: "Vout" }),
  titleNi("NON-INV: Av = +11"),
  ...nonInverting("100 kΩ", "Vout"),
  note("lbl_err", 310, "Error% = |Measured − Ideal| / Ideal × 100"),
);

/** Indexed array */
export const opampInvertingNonInvertingStepSchematics: SchematicData[] = [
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
  step11,
  step12,
  step13,
];

/** Theory diagram */
export const opampInvertingNonInvertingTheoryDiagram: SchematicData = step13;
