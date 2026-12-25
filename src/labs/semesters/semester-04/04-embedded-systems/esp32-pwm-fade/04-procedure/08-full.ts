import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32PwmDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "100 % duty",
  body: "With `ledcWrite(5, 255)` the pin is HIGH practically all the time and the LED is at full brightness. Try other values yourself: change the number and press Upload. With 0 the LED goes dark.",
  show: ["bb", "esp", "r1", "led1", "w_gpio5", "w_gnd_esp", "w_led_gnd"],
  highlight: "led1",
  schematic: esp32PwmDiagrams[4],
};
