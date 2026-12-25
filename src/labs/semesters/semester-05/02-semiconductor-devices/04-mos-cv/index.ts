import { modelLab } from "@/labs/model/model-lab";
import {
  mosCapacitance,
  mosConstants,
  regimeOf,
} from "@/labs/model/semiconductor";
import { curve } from "@/labs/model/views";

export const mosCvLab = modelLab({
  id: "pmos-capacitor-cv",
  title: "C-V Characteristic of a PMOS Capacitor",
  description:
    "Sweep the gate voltage of a MOS capacitor on n-type silicon at low and high frequency, and take the oxide thickness, doping and oxide charge from the curves.",
  tags: [
    "mos capacitor",
    "c-v",
    "oxide thickness",
    "flat-band voltage",
    "oxide charge",
    "high frequency",
  ],
  aim: "To obtain the low-frequency and high-frequency C-V curves of a MOS capacitor on n-type silicon, and to find how oxide thickness, doping and oxide charge change them.",
  theory: [
    "The capacitance of a MOS capacitor is measured with a small AC voltage on top of the DC gate voltage. It is the oxide capacitance in series with that of the silicon: $$\\frac{1}{C} = \\frac{1}{C_{ox}} + \\frac{1}{C_s}, \\qquad C_{ox} = \\frac{\\varepsilon_{ox}}{t_{ox}}$$",
    "In accumulation the electrons at the surface follow the AC signal, $C_s$ is large and $C \\approx C_{ox}$. This gives the oxide thickness. In depletion the depleted layer adds in series and $C$ falls.",
    "In inversion the result depends on the frequency. Holes are generated slowly. At **low frequency** they follow, and $C$ returns to $C_{ox}$. At **high frequency** they cannot, and $C$ stays at the minimum set by the widest depletion layer: $$\\frac{1}{C_{min}} = \\frac{1}{C_{ox}} + \\frac{W_{max}}{\\varepsilon_s}, \\qquad W_{max} = \\sqrt{\\frac{4\\varepsilon_s\\phi_F}{qN_D}}$$",
    "Positive charge in the oxide acts like a positive gate voltage. The whole curve moves to the left by $\\Delta V = -Q_f/C_{ox}$, without changing its shape.",
  ],
  tools: [
    [
      "MOS capacitor",
      "Oxide of 5 to 50 nm, donors 10¹⁵ to 10¹⁷ per cm³, 300 K",
    ],
    ["Gate supply", "−4 V to +4 V"],
    [
      "Capacitance meter",
      "Low frequency (quasi-static) and high frequency (1 MHz)",
    ],
  ],
  controls: [
    {
      kind: "range",
      id: "vg",
      label: "Gate voltage",
      min: -4,
      max: 4,
      step: 0.1,
      unit: "V",
      value: 2,
    },
    {
      kind: "range",
      id: "tox",
      label: "Oxide thickness",
      min: 5,
      max: 50,
      step: 5,
      unit: "nm",
      value: 20,
    },
    {
      kind: "choice",
      id: "nd",
      label: "Donors (cm⁻³)",
      options: [
        ["15", "10¹⁵"],
        ["16", "10¹⁶"],
        ["17", "10¹⁷"],
      ],
      value: "16",
    },
    {
      kind: "range",
      id: "qf",
      label: "Positive oxide charge",
      min: 0,
      max: 10,
      step: 1,
      unit: "× 10¹¹ /cm²",
      value: 0,
    },
  ],
  compute: (v) => {
    const mos = {
      nd: 10 ** Number(v.nd),
      tox: Number(v.tox) * 1e-7,
      qf: Number(v.qf) * 1e11,
    };
    const vg = Number(v.vg);
    const { cox, vfb, vt, cMin } = mosConstants(mos);
    const nF = (slow: boolean) => (g: number) =>
      mosCapacitance(mos, g, slow) * 1e9;
    return {
      views: [
        {
          kind: "plot",
          title: "Capacitance against gate voltage",
          height: 320,
          x: { label: "gate voltage (V)", min: -4, max: 4 },
          y: {
            label: "C (nF/cm²)",
            min: 0,
            max: Math.ceil((cox * 1e9 * 1.12) / 20) * 20,
          },
          marks: [
            { axis: "x", value: vg, label: "gate" },
            { axis: "y", value: cox * 1e9, label: "C_ox" },
          ],
          series: [
            curve("low frequency", nF(true), -4, 4, 241),
            curve("high frequency", nF(false), -4, 4, 241),
          ],
        },
      ],
      readings: [
        { id: "regime", label: "Condition", value: regimeOf(mos, vg) },
        {
          id: "cox",
          label: "C_ox",
          value: cox * 1e9,
          unit: "nF/cm²",
          digits: 1,
        },
        {
          id: "low",
          label: "C, low frequency",
          value: nF(true)(vg),
          unit: "nF/cm²",
          digits: 1,
        },
        {
          id: "high",
          label: "C, high frequency",
          value: nF(false)(vg),
          unit: "nF/cm²",
          digits: 1,
        },
        {
          id: "min",
          label: "C_min, formula",
          value: cMin * 1e9,
          unit: "nF/cm²",
          digits: 1,
        },
        {
          id: "vfb",
          label: "Flat-band voltage",
          value: vfb,
          unit: "V",
          digits: 2,
        },
        { id: "vt", label: "Threshold V_T", value: vt, unit: "V", digits: 2 },
      ],
    };
  },
  steps: [
    {
      label: "Accumulation",
      body: "Take a 20 nm oxide on silicon with 10¹⁶ donors per cm³, and apply +4 V. Both curves meet near C_ox = 172.7 nF/cm². From this value the thickness follows: 3.9 ε₀ / C_ox = 20 nm.",
      set: { vg: 4, tox: 20, nd: "16", qf: 0 },
      expect: {
        regime: "accumulation",
        cox: 172.7,
        low: [170.3, 1],
        high: [170.3, 1],
      },
    },
    {
      label: "Depletion",
      body: "Apply −0.5 V. The depleted layer adds its own capacitance in series, and C falls to 40.7 nF/cm², less than a quarter of C_ox. Both frequencies still agree.",
      set: { vg: -0.5 },
      expect: { regime: "depletion", low: [40.66, 0.3], high: [40.66, 0.3] },
    },
    {
      label: "Inversion",
      body: "Apply −3 V. At low frequency the holes follow the signal and C is back at 168 nF/cm². At high frequency it stays at 29 nF/cm². The simple formula for C_min gives 28.5.",
      set: { vg: -3 },
      expect: {
        regime: "inversion",
        low: [168.4, 0.8],
        high: [28.97, 0.2],
        min: [28.52, 0.1],
      },
    },
    {
      label: "Dope the silicon more",
      body: "Set 10¹⁷ donors per cm³. The depletion layer is thinner, so the high-frequency minimum rises to 64 nF/cm², and the threshold moves to −1.79 V. C_ox does not change. This is how the doping is read from a C-V curve.",
      set: { nd: "17" },
      expect: { cox: 172.7, high: [63.96, 0.2], vt: [-1.79, 0.01] },
    },
    {
      label: "Make the oxide thicker",
      body: "Return to 10¹⁶ and set 40 nm. C_ox halves to 86.3 nF/cm². The curve also stretches along the voltage axis, because more of the voltage is lost in the oxide.",
      set: { nd: "16", tox: 40, vg: 4 },
      expect: { cox: 86.3 },
    },
    {
      label: "Add oxide charge",
      body: "Return to 20 nm and add 5 × 10¹¹ positive charges per cm². The curves keep their shape and move left by 0.46 V. The threshold becomes −1.46 V. Clean processing keeps this charge small.",
      set: { tox: 20, qf: 5 },
      expect: { vfb: [-0.464, 0.002], vt: [-1.456, 0.005] },
    },
  ],
  observations: {
    paragraphs: [
      "Oxide 20 nm, donors 10¹⁶ cm⁻³, no oxide charge. C in nF/cm².",
    ],
    table: {
      headers: ["Gate voltage", "Condition", "Low frequency", "High frequency"],
      rows: [
        ["+4 V", "accumulation", "170.3", "170.3"],
        ["−0.5 V", "depletion", "40.7", "40.7"],
        ["−3 V", "inversion", "168.4", "29.0"],
      ],
    },
  },
  conclusion: [
    "The largest capacitance gives the oxide thickness, the high-frequency minimum gives the doping, and the shift of the curve gives the oxide charge.",
    "Low-frequency and high-frequency curves differ only in inversion, because the holes there are generated slowly.",
  ],
});
