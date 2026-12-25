import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32AnatomyDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "10. How a sketch runs",
  body: "An ESP32 sketch has the same shape as an Arduino one. setup() runs once at power-up and sets the pins up with pinMode(). loop() then runs again and again. Only the pin numbers change, and the voltage: HIGH is 3.3 V.\nPress Play and open the Serial Monitor: one line comes from setup(), then a new one from loop() every second.",
  show: ["bb", "esp", "w_gnd", "w_3v3", "w_5v", "vm33", "vm5"],
  highlight: "esp",
  schematic: esp32AnatomyDiagrams[2],
};
