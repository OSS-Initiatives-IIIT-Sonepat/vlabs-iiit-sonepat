import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step03 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Place D3 and D4 to complete the bridge",
  body: "Insert D3 in row c with its cathode in column 6 (a1) and its anode in column 3, and D4 in row d with its cathode in column 12 (a2) and its anode in column 15. Connect columns 3 and 15 to the ground rail (black). Each AC line now meets one upper and one lower diode, so every half-cycle finds a forward path through two diodes.",
  show: ["bb", "ac_src", "d1", "d2", "d3", "d4", "w_neg_d3", "w_neg_d4"],
  highlight: "d4",
  schematic,
};
