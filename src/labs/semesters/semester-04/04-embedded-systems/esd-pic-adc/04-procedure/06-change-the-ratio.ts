import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { DIVIDER, LED } from "../components";
import { adcPicDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Change the divider",
  body: "The bottom resistor R3 is now 20 kΩ. The middle point rises to\n$$5 \\times \\frac{20}{10 + 20} = 3.33\\text{ V}$$\nand the reading becomes about 682. That is above 512, so the LED is on. With 5 kΩ instead, the middle point would be 1.67 V, the reading about 341, and the LED off.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...DIVIDER, ...LED],
  highlight: "r_bot",
  schematic: adcPicDiagrams[4],
};
