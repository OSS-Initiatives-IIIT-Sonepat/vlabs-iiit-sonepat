import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picRd0Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Watch the toggle",
  body: "Each overflow toggles the LED, so it changes state every 0.5 s and one full blink takes 1.0 s. Open Registers and watch `TMR0` climb from 49 911.\nThe main loop is free. Put work into it, for example a counter, and the blink does not change.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: picRd0Diagrams[3],
};
