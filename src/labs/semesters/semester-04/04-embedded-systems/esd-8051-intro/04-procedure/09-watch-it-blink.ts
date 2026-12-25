import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { intro8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "9. Watch it blink",
  body: "The LED is on for half a second and off for half a second. You did not have to press anything: the reset network starts the program by itself when the power comes on. Press Reset chip and it starts over.\nChange `delay(500)` to `delay(100)` in both places, press Program chip, and the blink gets five times faster.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LED],
  highlight: "led1",
  schematic: intro8051Diagrams[4],
};
