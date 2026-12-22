import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step02 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Place D1 and D2 facing each other",
  body: "Insert D1 in row d with its anode in column 6 (a1) and D2 in row c with its anode in column 12 (a2). Both cathodes go into column 9, so the board joins them without a wire: current can only flow from the AC lines toward this node.",
  show: ["bb", "ac_src", "d1", "d2"],
  highlight: "d2",
  schematic,
};
