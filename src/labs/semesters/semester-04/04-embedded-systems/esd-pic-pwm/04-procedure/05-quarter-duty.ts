import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picCcp1Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "25 % duty",
  body: "The program now has `CCPR1L = 64`. The pin is HIGH for a quarter of each period:\n$$\\text{duty} = \\frac{64}{256} = 25\\,\\%$$\nThe average voltage is a quarter of 5 V, 1.25 V, and the LED is dim.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: picCcp1Diagrams[3],
};
