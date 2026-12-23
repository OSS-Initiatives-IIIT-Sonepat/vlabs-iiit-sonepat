import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step01 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Place the breadboard and connect the AC source",
  body: "Place the 830-point breadboard. Connect the two leads of the 12 V AC source to columns 6 and 12. They are the AC lines a1 and a2 that feed the diode bridge.",
  show: ["bb", "ac_src"],
  schematic,
};
