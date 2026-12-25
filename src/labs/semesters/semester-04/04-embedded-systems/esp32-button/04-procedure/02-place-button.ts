import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32ButtonDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "Place the push-button",
  body: "Push the four-leg push-button across the centre gap, with its legs in columns 9 and 11. Pressing it joins column 9 to column 11.",
  show: ["bb", "esp", "btn1"],
  highlight: "btn1",
  schematic: esp32ButtonDiagrams[1],
};
