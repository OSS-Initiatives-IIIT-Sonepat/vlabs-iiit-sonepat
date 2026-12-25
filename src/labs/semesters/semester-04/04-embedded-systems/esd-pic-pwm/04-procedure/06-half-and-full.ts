import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picCcp1Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "50 % and then 100 %",
  body: "With `CCPR1L = 128` the duty is 50 %, and the LED gets twice the average current of the step before. Now try 255 yourself: change the number and press Program chip. The duty is almost 100 % and the LED is at full brightness.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: picCcp1Diagrams[3],
};
