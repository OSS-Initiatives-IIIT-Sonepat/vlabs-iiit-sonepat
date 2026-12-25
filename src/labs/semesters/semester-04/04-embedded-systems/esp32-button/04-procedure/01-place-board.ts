import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32ButtonDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "Place the ESP32",
  body: "Place the breadboard with the ESP32 DevKit on its left, as in the blink experiment.",
  show: ["bb", "esp"],
  highlight: "esp",
  schematic: esp32ButtonDiagrams[0],
};
