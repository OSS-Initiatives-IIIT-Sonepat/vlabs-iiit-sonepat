import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step06 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/19-ce-transistor-characteristics";

export const step: SceneProcedureStep = {
  label: "Connect the collector supply.",
  body: "Connect $V_{CC}$ to column 18, return it to ground, and put the milliammeter from column 18 to the collector at column 23. Set $V_{CC} = 2.00\\,\\mathrm{V}$.",
  show: [
    "bb",
    "q1",
    "w_e_gnd",
    "rb",
    "w_b_rb",
    "psu_b",
    "am_ib",
    "vm_be",
    "psu_c",
    "am_ic",
  ],
  highlight: "am_ic",
  schematic,
};
