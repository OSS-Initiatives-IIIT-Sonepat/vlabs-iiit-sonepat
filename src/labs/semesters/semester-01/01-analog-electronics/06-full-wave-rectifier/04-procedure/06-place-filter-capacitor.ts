import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step06 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Add the filter capacitor",
  body: "Insert the 100 µF capacitor in row e with its positive lead in column 18 and its negative lead in column 19, and connect column 19 to the ground rail. It is now in parallel with the load: it charges toward the peak of each pulse and discharges slowly through the load, smoothing the pulsating DC into a much steadier voltage with a small residual ripple.",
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
    "c1",
    "w_c1_neg",
  ],
  highlight: "c1",
  schematic,
};
