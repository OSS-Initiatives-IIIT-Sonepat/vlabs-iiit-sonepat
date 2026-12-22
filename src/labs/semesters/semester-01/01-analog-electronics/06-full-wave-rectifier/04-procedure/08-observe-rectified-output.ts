import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step08 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Observe the rectified output",
  body: "With the full circuit assembled, compare the two conditions: without C1, the multimeter/scope shows a pulsating waveform at twice the AC input frequency. With C1 connected, the waveform flattens out close to the peak voltage, with only a small ripple remaining — this is the filtered DC supply.",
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
  schematic,
};
