import { modelLab } from "@/labs/model/model-lab";
import {
  type Dopant,
  equilibrium,
  intrinsic,
} from "@/labs/model/semiconductor";
import { curve } from "@/labs/model/views";

export const carrierConcentrationLab = modelLab({
  id: "fermi-level-carrier-concentration",
  title: "Fermi Level and Carrier Concentration against Temperature",
  description:
    "Dope silicon, change its temperature, and follow the Fermi level and the electrons and holes through freeze-out, extrinsic and intrinsic conduction.",
  tags: [
    "fermi level",
    "carrier concentration",
    "doping",
    "silicon",
    "temperature",
    "freeze-out",
  ],
  aim: "To find how the Fermi level and the electron and hole concentrations of doped silicon change with doping and temperature.",
  theory: [
    "In a semiconductor in equilibrium the electron and hole concentrations follow from the distance of the **Fermi level** $E_F$ to the band edges: $$n = N_C\\,e^{-(E_C - E_F)/kT}, \\qquad p = N_V\\,e^{-(E_F - E_V)/kT}$$ $N_C$ and $N_V$ are the effective densities of states and grow as $T^{3/2}$.",
    "Their product does not depend on the doping: $$n\\,p = n_i^2, \\qquad n_i = \\sqrt{N_C N_V}\\,e^{-E_g/2kT}$$ For silicon at 300 K, $n_i \\approx 10^{10}$ cm⁻³. Near room temperature it doubles about every 8 K.",
    "Donors (phosphorus) add electrons and raise $E_F$ towards $E_C$; acceptors (boron) add holes and lower it towards $E_V$. With full ionisation in n-type silicon $$n \\approx N_D, \\qquad E_F - E_i = kT \\ln\\frac{N_D}{n_i}$$",
    "Three ranges follow. At low temperature many dopants keep their electron: **freeze-out**. Around room temperature all are ionised and $n = N_D$: the **extrinsic** range. At high temperature $n_i$ passes $N_D$ and the doping no longer matters: the **intrinsic** range.",
    "The model solves charge neutrality $n + N_A^- = p + N_D^+$ for $E_F$, with a dopant level 45 meV from the band edge and a band gap that shrinks with temperature.",
  ],
  tools: [
    ["Silicon sample", "Phosphorus or boron, 10¹⁴ to 10¹⁸ atoms per cm³"],
    ["Temperature control", "50 K to 800 K"],
    ["Displays", "Band edges with the Fermi level, and the concentrations"],
  ],
  controls: [
    {
      kind: "choice",
      id: "dopant",
      label: "Dopant",
      options: [
        ["phosphorus", "Phosphorus (donor, n-type)"],
        ["boron", "Boron (acceptor, p-type)"],
      ],
      value: "phosphorus",
    },
    {
      kind: "choice",
      id: "density",
      label: "Doping (cm⁻³)",
      options: [
        ["14", "10¹⁴"],
        ["15", "10¹⁵"],
        ["16", "10¹⁶"],
        ["17", "10¹⁷"],
        ["18", "10¹⁸"],
      ],
      value: "16",
    },
    {
      kind: "range",
      id: "T",
      label: "Temperature",
      min: 50,
      max: 800,
      step: 10,
      unit: "K",
      value: 300,
    },
  ],
  compute: (v) => {
    const dopant = v.dopant as Dopant;
    const density = 10 ** Number(v.density);
    const T = Number(v.T);
    const at = (t: number) => equilibrium(dopant, density, t);
    const now = at(T);
    const ni = intrinsic(T);
    const major = dopant === "phosphorus" ? now.n : now.p;
    const floor = (x: number) => Math.max(x, 1e2);
    const mark = { axis: "x", value: T, label: `${T} K` } as const;
    const x = { label: "temperature (K)", min: 50, max: 800 };
    return {
      views: [
        {
          kind: "plot",
          title: "Energy levels, measured from the valence band edge",
          x,
          y: { label: "energy (eV)", min: -0.1, max: 1.3 },
          marks: [mark],
          series: [
            {
              ...curve("Fermi level", (t) => at(t).ef, 50, 800, 160),
              color: 2,
            },
            {
              ...curve("conduction band edge", (t) => at(t).gap, 50, 800, 60),
              color: 1,
            },
            {
              ...curve("intrinsic level", (t) => at(t).ei, 50, 800, 60),
              color: 4,
            },
            { ...curve("valence band edge", () => 0, 50, 800, 2), color: 3 },
          ],
        },
        {
          kind: "plot",
          title: "Concentrations (values under 10² are drawn at 10²)",
          x,
          y: { label: "per cm³", min: 1e2, max: 1e20, log: true },
          marks: [mark],
          series: [
            {
              ...curve("electrons n", (t) => floor(at(t).n), 50, 800, 160),
              color: 1,
            },
            {
              ...curve("holes p", (t) => floor(at(t).p), 50, 800, 160),
              color: 2,
            },
            {
              ...curve(
                "intrinsic nᵢ",
                (t) => floor(intrinsic(t)),
                50,
                800,
                160,
              ),
              color: 4,
            },
          ],
        },
      ],
      readings: [
        { id: "n", label: "Electrons n", value: now.n, unit: "cm⁻³" },
        { id: "p", label: "Holes p", value: now.p, unit: "cm⁻³" },
        { id: "ni", label: "Intrinsic nᵢ", value: ni, unit: "cm⁻³" },
        {
          id: "shift",
          label: "E_F − Eᵢ",
          value: now.ef - now.ei,
          unit: "eV",
          digits: 3,
        },
        {
          id: "ionised",
          label: "Dopants ionised",
          value: 100 * now.ionised,
          unit: "%",
          digits: 1,
        },
        {
          id: "range",
          label: "Range",
          value:
            major < 0.9 * density
              ? "freeze-out"
              : major > 1.1 * density
                ? "intrinsic"
                : "extrinsic",
        },
      ],
    };
  },
  steps: [
    {
      label: "Room temperature, n-type",
      body: "Dope with 10¹⁶ cm⁻³ of phosphorus at 300 K. Nearly all donors are ionised, so n is 10¹⁶ cm⁻³. The holes fall to about 10⁴ cm⁻³, because n·p stays at nᵢ². The Fermi level is 0.355 eV above the intrinsic level.",
      set: { dopant: "phosphorus", density: "16", T: 300 },
      expect: {
        n: 9.96e15,
        p: [1.14e4, 5e2],
        ni: 1.067e10,
        shift: [0.355, 0.001],
        range: "extrinsic",
      },
    },
    {
      label: "Dope it more",
      body: "Set 10¹⁷ cm⁻³. For ten times the donors the Fermi level rises by kT·ln 10, about 0.06 eV. It does not depend on the level it started from.",
      set: { density: "17" },
      expect: { shift: [0.414, 0.002], range: "extrinsic" },
    },
    {
      label: "Change to boron",
      body: "Boron makes the sample p-type. The Fermi level drops below the intrinsic level by nearly the same distance, and now the holes are the majority.",
      set: { dopant: "boron", density: "16" },
      expect: {
        p: [9.9e15, 1.5e14],
        shift: [-0.355, 0.002],
        range: "extrinsic",
      },
    },
    {
      label: "Cool it down",
      body: "Return to phosphorus and cool to 70 K. Only about a quarter of the donors give up their electron. The Fermi level lies close to the conduction band. This is freeze-out.",
      set: { dopant: "phosphorus", T: 70 },
      expect: { ionised: [26, 3], range: "freeze-out" },
    },
    {
      label: "Heat it up",
      body: "Heat to 750 K. The intrinsic concentration has passed the doping. Electrons and holes are now nearly equal in number, and the Fermi level is back near the middle of the gap. A transistor stops working long before this.",
      set: { T: 750 },
      expect: { shift: [0.005, 0.005], range: "intrinsic" },
    },
  ],
  observations: {
    paragraphs: ["Phosphorus, 10¹⁶ cm⁻³."],
    table: {
      headers: ["T", "n (cm⁻³)", "E_F − Eᵢ", "Range"],
      rows: [
        ["70 K", "2.62 × 10¹⁵", "0.540 eV", "freeze-out"],
        ["300 K", "9.96 × 10¹⁵", "0.355 eV", "extrinsic"],
        ["750 K", "6.61 × 10¹⁶", "0.005 eV", "intrinsic"],
      ],
    },
  },
  conclusion: [
    "Doping moves the Fermi level by kT·ln(N/nᵢ) from the middle of the gap, up for donors and down for acceptors.",
    "The majority concentration equals the doping only in the extrinsic range. Heavier doping keeps a sample extrinsic up to a higher temperature.",
  ],
});
