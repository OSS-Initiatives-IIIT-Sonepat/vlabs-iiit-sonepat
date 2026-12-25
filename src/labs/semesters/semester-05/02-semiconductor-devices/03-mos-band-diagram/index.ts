import { modelLab } from "@/labs/model/model-lab";
import {
  bandBending,
  bandGap,
  mosConstants,
  regimeOf,
  surfacePotential,
} from "@/labs/model/semiconductor";
import { type Point } from "@/labs/model/types";

const UM = 1e4;
const GAP = bandGap(300);

export const mosBandDiagramLab = modelLab({
  id: "pmos-capacitor-band-diagram",
  title: "Energy Bands of a PMOS Capacitor",
  description:
    "Move the gate voltage of a metal-oxide-silicon capacitor on n-type silicon and watch its bands bend from accumulation through depletion to inversion.",
  tags: [
    "mos capacitor",
    "band diagram",
    "accumulation",
    "depletion",
    "inversion",
    "threshold voltage",
  ],
  aim: "To see how the gate voltage bends the energy bands of a MOS capacitor on n-type silicon, and to find its threshold voltage.",
  theory: [
    "A MOS capacitor is a gate, a thin oxide and silicon. With n-type silicon under the gate it is the heart of a p-channel transistor, hence the name PMOS capacitor. No current flows, so the Fermi level in the silicon is level; the gate voltage can only bend the bands.",
    "With an ideal gate the bands are flat at $V_G = 0$. A positive gate attracts electrons to the surface and bends the bands down: **accumulation**. A negative gate pushes electrons away and bends them up: **depletion**, a layer with only the fixed donor ions.",
    "The amount of bending at the surface is the surface potential $\\psi_s$. Let $\\phi_F = (kT/q)\\ln(N_D/n_i)$. When $\\psi_s = -2\\phi_F$ the surface has as many holes as the bulk has electrons: **inversion**. The gate voltage at this point is the threshold $$V_T = -2\\phi_F - \\frac{\\sqrt{4\\varepsilon_s q N_D \\phi_F}}{C_{ox}}$$",
    "Beyond the threshold, more gate voltage draws more holes to the surface. The bands hardly bend further and the depletion layer stops growing.",
    "The model solves $V_G = \\psi_s - Q_s(\\psi_s)/C_{ox}$ with the exact charge of electrons, holes and donors at 300 K.",
  ],
  tools: [
    ["MOS capacitor", "Ideal gate, oxide of 5 to 50 nm, n-type silicon"],
    ["Gate supply", "−4 V to +4 V"],
    [
      "Displays",
      "Band edges against depth, and surface potential against gate voltage",
    ],
  ],
  controls: [
    {
      kind: "range",
      id: "vg",
      label: "Gate voltage",
      min: -4,
      max: 4,
      step: 0.05,
      unit: "V",
      value: 0,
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
      id: "tox",
      label: "Oxide thickness",
      min: 5,
      max: 50,
      step: 5,
      unit: "nm",
      value: 20,
    },
  ],
  compute: (v) => {
    const mos = { nd: 10 ** Number(v.nd), tox: Number(v.tox) * 1e-7 };
    const vg = Number(v.vg);
    const { vt, phiF, wMax } = mosConstants(mos);
    const depth = 2 * wMax;
    const bend = bandBending(mos, vg, depth);
    const s = bend[0][1];
    // energies from the Fermi level of the silicon
    const ei = -phiF;
    const line = (offset: number) =>
      bend.map(([x, p]): Point => [x * UM, offset - p]);
    const sweep: Point[] = Array.from({ length: 81 }, (_, i) => {
      const g = -4 + i * 0.1;
      return [g, surfacePotential(mos, g)];
    });
    return {
      views: [
        {
          kind: "plot",
          title: "Bands in the silicon; the oxide is at the left edge",
          height: 280,
          x: { label: "depth below the oxide (µm)", min: 0, max: depth * UM },
          y: { label: "energy (eV)", min: -1.4, max: 1.4 },
          series: [
            {
              name: "conduction band edge",
              points: line(ei + GAP / 2),
              color: 1,
            },
            {
              name: "Fermi level",
              points: [
                [0, 0],
                [depth * UM, 0],
              ],
              color: 2,
            },
            { name: "valence band edge", points: line(ei - GAP / 2), color: 3 },
            { name: "intrinsic level", points: line(ei), color: 4 },
          ],
        },
        {
          kind: "plot",
          title: "Surface potential against gate voltage",
          height: 200,
          x: { label: "gate voltage (V)", min: -4, max: 4 },
          y: { label: "volts", min: -1.2, max: 0.6 },
          marks: [
            { axis: "x", value: vg, label: "gate" },
            { axis: "y", value: -2 * phiF, label: "−2φF" },
          ],
          series: [{ name: "surface potential", points: sweep }],
        },
      ],
      readings: [
        { id: "regime", label: "Condition", value: regimeOf(mos, vg) },
        {
          id: "psi",
          label: "Surface potential",
          value: s,
          unit: "V",
          digits: 3,
        },
        { id: "limit", label: "−2φF", value: -2 * phiF, unit: "V", digits: 3 },
        { id: "vt", label: "Threshold V_T", value: vt, unit: "V", digits: 2 },
        {
          id: "oxide",
          label: "Voltage on the oxide",
          value: vg - s,
          unit: "V",
          digits: 2,
        },
      ],
    };
  },
  steps: [
    {
      label: "Flat bands",
      body: "Apply 0 V to a capacitor with 10¹⁶ donors per cm³ and a 20 nm oxide. The bands are straight. The Fermi level lies above the intrinsic level, as it must in n-type silicon.",
      set: { vg: 0, nd: "16", tox: 20 },
      expect: { regime: "flat band", psi: [0, 0.001], limit: -0.711 },
    },
    {
      label: "Accumulation",
      body: "Apply +2 V. The bands bend down by 0.18 V at the surface, where the conduction band comes close to the Fermi level. Electrons collect there. Most of the voltage, 1.82 V, is across the oxide.",
      set: { vg: 2 },
      expect: {
        regime: "accumulation",
        psi: [0.182, 0.002],
        oxide: [1.82, 0.01],
      },
    },
    {
      label: "Depletion",
      body: "Apply −0.5 V. The bands bend up by 0.32 V, and the intrinsic level at the surface comes near the Fermi level. Electrons have been pushed away and only donor ions are left.",
      set: { vg: -0.5 },
      expect: { regime: "depletion", psi: [-0.319, 0.002] },
    },
    {
      label: "Inversion",
      body: "Apply −2 V, beyond the threshold of −0.99 V. At the surface the intrinsic level is above the Fermi level by more than φF, so the surface has become p-type: a layer of holes.",
      set: { vg: -2 },
      expect: {
        regime: "inversion",
        vt: [-0.992, 0.005],
        psi: [-0.867, 0.003],
      },
    },
    {
      label: "Beyond the threshold",
      body: "Go on to −4 V. The surface potential changes only from −0.87 V to −0.92 V: the holes screen the silicon and almost all of the added voltage falls across the oxide.",
      set: { vg: -4 },
      expect: { regime: "inversion", psi: [-0.918, 0.005] },
    },
    {
      label: "Change the threshold",
      body: "Raise the donors to 10¹⁷ cm⁻³. More charge must be uncovered before inversion, so the threshold moves to about −1.8 V. Then make the oxide 5 nm: the gate holds the surface more firmly and the threshold comes down again, to about −1.07 V.",
      set: { nd: "17" },
      expect: { vt: [-1.78, 0.03] },
    },
  ],
  observations: {
    paragraphs: ["Donors 10¹⁶ cm⁻³, oxide 20 nm, threshold −0.99 V."],
    table: {
      headers: ["Gate voltage", "Surface potential", "Condition"],
      rows: [
        ["+2 V", "+0.182 V", "accumulation"],
        ["0 V", "0", "flat band"],
        ["−0.5 V", "−0.319 V", "depletion"],
        ["−2 V", "−0.867 V", "inversion"],
        ["−4 V", "−0.920 V", "inversion"],
      ],
    },
  },
  conclusion: [
    "On n-type silicon a positive gate accumulates electrons, a small negative one depletes the surface, and one below the threshold inverts it to p-type.",
    "The surface potential stops near −2φF. The threshold moves to more negative voltages with heavier doping and with a thicker oxide.",
  ],
});
