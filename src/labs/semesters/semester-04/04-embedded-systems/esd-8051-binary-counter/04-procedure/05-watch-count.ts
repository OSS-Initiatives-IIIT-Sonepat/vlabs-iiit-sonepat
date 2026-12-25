import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LEDS } from "../components";
import { leds8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Watch the count",
  body: "The LEDs show the count in binary, one step per half second. LED0 is worth 1, LED1 is worth 2, LED2 is worth 4 and LED3 is worth 8. At count 5, LED0 and LED2 are on:\n$$0101_2 = 4 + 1 = 5$$\nCount 15 is all four on, and the next step returns to 0. Change `STOP` to 9, press Program chip, and the count restarts after 9.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LEDS],
  highlight: "led2",
  schematic: leds8051Diagrams[4],
};
