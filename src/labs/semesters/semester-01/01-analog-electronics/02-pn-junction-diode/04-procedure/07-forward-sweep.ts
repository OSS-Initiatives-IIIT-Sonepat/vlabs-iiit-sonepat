import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step07 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/02-pn-junction-diode";

export const step: SceneProcedureStep = {
  label: "Forward bias sweep: 0 → 1.5 V in 0.1 V steps.",
  body:
    "Power on. Increase $V_s$ from 0 V to 1.5 V in **0.1 V steps**. Record $V_D$ and $I_D$ at each step.\n" +
    "Expect: negligible current below $\\approx 0.5\\,\\text{V}$; exponential rise above it. At $V_s = 1\\,\\text{V}$ the diode has about 0.61 V across it and carries about 0.39 mA.\n" +
    "Take **finer steps** (0.05 V) near the knee region (0.5–0.8 V on the supply) for a smooth curve.",
  show: ["bb", "psu", "am1", "r1", "d1", "w_r_d1", "w_d1_gnd", "vm1"],
  highlight: "am1",
  schematic,
};
