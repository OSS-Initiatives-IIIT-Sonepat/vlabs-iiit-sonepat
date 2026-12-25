import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picRd0Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Work out the timer value",
  body: "The clock is 8 MHz and Timer0 is fed with a quarter of it, through a 1:64 prescaler:\n$$f = \\frac{8\\text{ MHz}}{4 \\times 64} = 31\\,250\\text{ counts/s}$$\nHalf a second is therefore 15 625 counts. The timer overflows after 65 535, so it has to start at\n$$65\\,536 - 15\\,625 = 49\\,911$$\nThis value (0xC2F7) is loaded into `TMR0` after every overflow.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "u1",
  schematic: picRd0Diagrams[3],
};
