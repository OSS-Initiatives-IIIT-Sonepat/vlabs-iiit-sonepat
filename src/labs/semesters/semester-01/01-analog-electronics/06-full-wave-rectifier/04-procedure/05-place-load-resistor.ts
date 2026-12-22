import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step05 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Place the load resistor across the output",
  body: "Insert the 1 kΩ load resistor in row c from column 18 to column 21 and connect column 21 to the ground rail. This is where you will read the pulsating DC output before any filtering is added.",
  show: [
    "bb",
    "ac_src",
    "d1",
    "d2",
    "d3",
    "d4",
    "w_neg_d3",
    "w_neg_d4",
    "w_pos",
    "r_load",
    "w_rload_neg",
  ],
  highlight: "r_load",
  schematic,
};
