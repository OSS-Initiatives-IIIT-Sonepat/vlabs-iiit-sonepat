import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32BlinkDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "The LED turns off",
  body: "Half a second later GPIO2 goes LOW (0 V) and the LED turns off. One full blink takes\n$$T = 500 + 500 = 1000\\text{ ms} = 1\\text{ s}$$\nChange both delays to 100, press Upload, and the blink gets five times faster.",
  show: ["bb", "esp", "r1", "led1", "w_gpio2", "w_gnd_esp", "w_led_gnd"],
  highlight: "led1",
  schematic: esp32BlinkDiagrams[4],
};
