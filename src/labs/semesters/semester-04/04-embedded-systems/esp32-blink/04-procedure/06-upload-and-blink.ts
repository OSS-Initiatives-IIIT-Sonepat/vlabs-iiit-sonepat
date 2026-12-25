import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32BlinkDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "Upload and watch",
  body: "Plug in the micro-USB cable: it powers the board and carries the sketch. (On a real PC, choose ESP32 Dev Module and its port in the Arduino IDE first.)\nPress Play. `setup()` makes GPIO2 an output. `loop()` writes HIGH, waits 500 ms, writes LOW and waits again. While GPIO2 is HIGH it gives 3.3 V, and the green LED is on. The current is\n$$I = \\frac{3.3 - 2}{330} \\approx 4\\text{ mA}$$",
  show: ["bb", "esp", "r1", "led1", "w_gpio2", "w_gnd_esp", "w_led_gnd"],
  highlight: "led1",
  schematic: esp32BlinkDiagrams[4],
};
