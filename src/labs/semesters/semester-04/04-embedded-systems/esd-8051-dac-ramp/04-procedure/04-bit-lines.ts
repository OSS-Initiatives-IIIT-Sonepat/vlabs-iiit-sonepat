import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LADDER, BITS } from "../components";
import { dac8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Connect the bit lines",
  body: "Connect P1.0 (pin 1) to column 34, P1.1 to column 41, P1.2 to column 48 and P1.3 to column 55, all in row i. Each bit now drives its node through 2R: P1.3 reaches the output node N3 directly and has the largest weight, P1.0 reaches N0 at the far end and has the smallest.\nAn 8051 pin holds a 1 only weakly, too weakly for this ladder. So add a 2.2 kΩ pull-up from each bit line to +5 V, in row j: columns 34 to 37, 41 to 44, 48 to 51 and 55 to 58, with a red jumper from each right leg to the bottom + rail.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LADDER, ...BITS],
  highlight: "w_b3",
  schematic: dac8051Diagrams[5],
};
