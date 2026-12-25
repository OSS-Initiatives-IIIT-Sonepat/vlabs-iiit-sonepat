import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picRd0Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Change the clock to 4 MHz",
  body: "Only one line of the program is different now: `OSCCON = 0x60`, which is 4 MHz. `_XTAL_FREQ` still says 8 MHz, so the delay loops are the same, but each instruction takes twice as long:\n$$T = 1.0\\text{ s} \\times \\frac{8\\text{ MHz}}{4\\text{ MHz}} = 2.0\\text{ s}$$\nThe delays did not change; the clock did. On a real board, always keep `_XTAL_FREQ` equal to the true clock.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: picRd0Diagrams[3],
};
