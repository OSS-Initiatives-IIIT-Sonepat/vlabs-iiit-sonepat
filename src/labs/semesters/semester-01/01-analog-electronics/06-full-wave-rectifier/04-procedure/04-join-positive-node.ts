import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step04 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Take the positive output",
  body: "Run one orange jumper from column 9, where the cathodes of D1 and D2 meet, to column 18. The two diodes conduct on alternating half-cycles, but both push current the same way into this node: it is the positive (+) output of the rectifier.",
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
  ],
  schematic,
};
