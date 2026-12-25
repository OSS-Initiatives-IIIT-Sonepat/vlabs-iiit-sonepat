import { modelLab } from "@/labs/model/model-lab";
import { junction } from "@/labs/model/semiconductor";
import { type Point } from "@/labs/model/types";
import { curve } from "@/labs/model/views";

const DOPING = [
  ["15", "10¹⁵"],
  ["16", "10¹⁶"],
  ["17", "10¹⁷"],
  ["18", "10¹⁸"],
] as const;
const UM = 1e4; // cm to µm

export const pnJunctionDepletionLab = modelLab({
  id: "pn-junction-depletion-region",
  title: "Depletion Region of a PN Junction",
  description:
    "Set the doping of both sides and the bias, and see the depletion region, its electric field, its potential and its capacitance change.",
  tags: [
    "pn junction",
    "depletion region",
    "built-in potential",
    "electric field",
    "junction capacitance",
  ],
  aim: "To study how doping and bias change the width, the electric field and the capacitance of the depletion region of an abrupt silicon pn junction.",
  theory: [
    "Where p-type and n-type silicon meet, electrons and holes diffuse across and recombine. They leave a **depletion region** without free carriers: negative acceptor ions on the p side and positive donor ions on the n side. The field of these charges stops further diffusion.",
    "In equilibrium the potential across the region is the built-in potential $$V_{bi} = \\frac{kT}{q} \\ln\\frac{N_A N_D}{n_i^2}$$",
    "With an applied voltage $V$ (negative in reverse) the width is $$W = \\sqrt{\\frac{2\\varepsilon_s (V_{bi} - V)}{q}\\left(\\frac{1}{N_A} + \\frac{1}{N_D}\\right)}$$",
    "The charges on both sides are equal, $N_A x_p = N_D x_n$, so the region reaches further into the **lightly doped** side. The field is a triangle with its peak at the junction, $E_{max} = qN_D x_n/\\varepsilon_s$, and the area under it is $V_{bi} - V$.",
    "The region behaves like a plate capacitor, $C = \\varepsilon_s/W$ per unit area. A reverse voltage lowers it; the varactor diode uses this.",
  ],
  tools: [
    [
      "Abrupt silicon junction",
      "300 K, 10¹⁵ to 10¹⁸ atoms per cm³ on each side",
    ],
    ["Bias supply", "−20 V to +0.4 V"],
    ["Displays", "Charge, electric field and potential against position"],
  ],
  controls: [
    {
      kind: "choice",
      id: "na",
      label: "Acceptors on the p side (cm⁻³)",
      options: DOPING,
      value: "16",
    },
    {
      kind: "choice",
      id: "nd",
      label: "Donors on the n side (cm⁻³)",
      options: DOPING,
      value: "16",
    },
    {
      kind: "range",
      id: "v",
      label: "Applied voltage V",
      min: -20,
      max: 0.4,
      step: 0.1,
      unit: "V",
      value: 0,
    },
  ],
  compute: (v) => {
    const na = 10 ** Number(v.na);
    const nd = 10 ** Number(v.nd);
    const V = Number(v.v);
    const j = junction(na, nd, V);
    const [xp, xn] = [j.xp * UM, j.xn * UM];
    const drop = j.vbi - V;
    const reach = +(1.25 * Math.max(xp, xn)).toPrecision(2);
    const onP = (drop * xp) / (xp + xn); // potential gained on the p side
    const potential = (x: number) =>
      x <= -xp
        ? 0
        : x >= xn
          ? drop
          : x < 0
            ? onP * (1 + x / xp) ** 2
            : drop - (drop - onP) * (1 - x / xn) ** 2;
    const x = {
      label: "position (µm): p side left, n side right",
      min: -reach,
      max: reach,
    };
    const rho = Math.max(na, nd);
    return {
      views: [
        {
          kind: "plot",
          title: "Charge of the ions",
          height: 160,
          x,
          y: { label: "relative", min: -1.2, max: 1.2 },
          series: [
            {
              name: "charge",
              style: "steps",
              points: [
                [-reach, 0],
                [-xp, -na / rho],
                [0, nd / rho],
                [xn, 0],
                [reach, 0],
              ] as Point[],
            },
          ],
        },
        {
          kind: "plot",
          title: "Electric field (strength)",
          height: 180,
          x,
          y: {
            label: "kV/cm",
            min: 0,
            max: Math.ceil((j.field / 1000) * 0.11) * 10,
          },
          series: [
            {
              name: "field",
              color: 2,
              points: [
                [-reach, 0],
                [-xp, 0],
                [0, j.field / 1000],
                [xn, 0],
                [reach, 0],
              ],
            },
          ],
        },
        {
          kind: "plot",
          title: "Potential",
          height: 180,
          x,
          y: {
            label: "volts",
            min: 0,
            max:
              drop > 2 ? Math.ceil(drop * 1.1) : +(drop * 1.2).toFixed(1) + 0.1,
          },
          series: [
            { ...curve("potential", potential, -reach, reach, 300), color: 3 },
          ],
        },
      ],
      readings: [
        {
          id: "vbi",
          label: "Built-in potential",
          value: j.vbi,
          unit: "V",
          digits: 3,
        },
        { id: "w", label: "Width W", value: xp + xn, unit: "µm", digits: 3 },
        {
          id: "xp",
          label: "Into the p side",
          value: xp,
          unit: "µm",
          digits: 3,
        },
        {
          id: "xn",
          label: "Into the n side",
          value: xn,
          unit: "µm",
          digits: 3,
        },
        {
          id: "field",
          label: "Largest field",
          value: j.field / 1000,
          unit: "kV/cm",
          digits: 1,
        },
        {
          id: "c",
          label: "Capacitance",
          value: j.c * 1e9,
          unit: "nF/cm²",
          digits: 1,
        },
      ],
    };
  },
  steps: [
    {
      label: "A symmetrical junction",
      body: "Dope both sides with 10¹⁶ cm⁻³ and apply no voltage. The built-in potential is 0.711 V. The region is 0.43 µm wide and reaches equally far into both sides.",
      set: { na: "16", nd: "16", v: 0 },
      expect: {
        vbi: 0.711,
        w: [0.429, 0.003],
        xp: [0.2145, 0.002],
        xn: [0.2145, 0.002],
      },
    },
    {
      label: "Dope the p side heavily",
      body: "Set the acceptors to 10¹⁸ cm⁻³. The region now lies almost wholly in the n side: the ratio of the two widths is 100 to 1. Such a one-sided junction is called p⁺n.",
      set: { na: "18" },
      expect: {
        vbi: [0.8295, 0.002],
        xn: [0.3276, 0.003],
        xp: [0.00328, 0.0001],
      },
    },
    {
      label: "Apply reverse bias",
      body: "Set −5 V. The potential step grows to 5.83 V and the width by the square root of 5.83/0.83, to 0.87 µm. The peak field rises to 134 kV/cm.",
      set: { v: -5 },
      expect: { w: [0.877, 0.006], field: [134, 1.5] },
    },
    {
      label: "Go to −20 V",
      body: "The region is now 1.65 µm wide and the capacitance has fallen to 6.3 nF/cm², one fifth of its value at 0 V. The field is 253 kV/cm. Silicon breaks down at roughly 300 to 400 kV/cm at this doping.",
      set: { v: -20 },
      expect: { w: [1.65, 0.015], c: [6.3, 0.1], field: [253, 3] },
    },
    {
      label: "Apply forward bias",
      body: "Set +0.4 V. The barrier falls to 0.43 V, the region shrinks to 0.24 µm and the capacitance rises. With a little more voltage carriers cross in large numbers, and the depletion model no longer holds.",
      set: { v: 0.4 },
      expect: { w: [0.238, 0.003], c: [43.5, 0.8] },
    },
  ],
  observations: {
    paragraphs: ["Acceptors 10¹⁸ cm⁻³, donors 10¹⁶ cm⁻³, 300 K."],
    table: {
      headers: ["V", "W (µm)", "Largest field (kV/cm)", "C (nF/cm²)"],
      rows: [
        ["+0.4 V", "0.237", "36.3", "43.7"],
        ["0 V", "0.329", "50.4", "31.5"],
        ["−5 V", "0.873", "134", "11.9"],
        ["−20 V", "1.649", "253", "6.28"],
      ],
    },
  },
  conclusion: [
    "The depletion region widens as the square root of the potential across it, and extends mainly into the lightly doped side.",
    "Reverse bias raises the peak field and lowers the capacitance; forward bias does the opposite.",
  ],
});
