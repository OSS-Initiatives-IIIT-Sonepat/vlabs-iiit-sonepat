import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step05 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/18-center-tapped-full-wave";

export const step: SceneProcedureStep = {
  label: "Take the output from the cathodes.",
  body: "Run one orange jumper from the cathode column, 9, to column 16. This is the positive output node: the load current leaves it in the same direction on both half-cycles.",
  show: ["bb", "t1", "w_s1", "w_s2", "w_ct", "d1", "d2", "w_pos"],
  highlight: "w_pos",
  schematic,
};
