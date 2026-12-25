import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32PwmDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "50 % duty",
  body: "The sketch now has `ledcWrite(5, 128)`. The duty is 128 of 256, which is 50 %, and the LED gets twice the average current of the step before.",
  show: ["bb", "esp", "r1", "led1", "w_gpio5", "w_gnd_esp", "w_led_gnd"],
  highlight: "led1",
  schematic: esp32PwmDiagrams[4],
};
