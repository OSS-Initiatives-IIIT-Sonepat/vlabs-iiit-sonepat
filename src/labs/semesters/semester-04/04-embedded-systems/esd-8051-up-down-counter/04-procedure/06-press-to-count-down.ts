import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LEDS, BUTTON } from "../components";
import { upDown8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Press to count down",
  body: "Press and hold the button on the bench. P3.2 is pulled to ground, the program sees `DIR` = 0, and `count--` runs: the count goes down, and 0 is followed by 15. Release the button and it goes back up.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LEDS, ...BUTTON],
  highlight: "btn1",
  schematic: upDown8051Diagrams[5],
};
