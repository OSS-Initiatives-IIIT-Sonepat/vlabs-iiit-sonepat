import { type SceneProcedureStep } from "@/labs/experiments/types";
import { esp32ButtonDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/diagrams";

export const step: SceneProcedureStep = {
  label: "Read the released button",
  body: "Plug in the micro-USB cable: it powers the board and carries the sketch. (On a real PC, choose ESP32 Dev Module and its port in the Arduino IDE first.)\nPress Play and open the Serial Monitor. The sketch turns the internal pull-up of GPIO4 on, then prints `digitalRead(4)` every 200 ms. With the button released, the pull-up holds the pin at 3.3 V and every line is 1.",
  show: ["bb", "esp", "btn1", "w_gpio4", "w_btn_gnd", "w_gnd_esp"],
  highlight: "btn1",
  schematic: esp32ButtonDiagrams[3],
};
