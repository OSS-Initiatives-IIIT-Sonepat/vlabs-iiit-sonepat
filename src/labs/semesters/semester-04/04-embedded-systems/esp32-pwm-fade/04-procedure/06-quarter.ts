import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32PwmDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "25 % duty",
  body: "Plug in the micro-USB cable: it powers the board and carries the sketch. (On a real PC, choose ESP32 Dev Module and its port in the Arduino IDE first.)\nPress Play. `ledcAttach(5, 5000, 8)` sets up PWM on GPIO5 at 5 kHz with 8 bits, so the duty goes from 0 to 255. `ledcWrite(5, 64)` keeps the pin HIGH for 64 of 256 parts of each period:\n$$\\text{duty} = \\frac{64}{256} = 25\\,\\%$$\nThe LED is dim.",
  show: ["bb", "esp", "r1", "led1", "w_gpio5", "w_gnd_esp", "w_led_gnd"],
  highlight: "led1",
  schematic: esp32PwmDiagrams[4],
};
