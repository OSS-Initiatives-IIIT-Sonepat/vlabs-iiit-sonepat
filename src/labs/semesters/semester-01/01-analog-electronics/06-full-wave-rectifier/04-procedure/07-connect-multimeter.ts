import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step07 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Connect the multimeter across the load",
  body: "Clip the multimeter probes across the load resistor — positive node to ground — to read the average DC output voltage.",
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
    "dmm",
  ],
  highlight: "dmm",
  schematic,
};
