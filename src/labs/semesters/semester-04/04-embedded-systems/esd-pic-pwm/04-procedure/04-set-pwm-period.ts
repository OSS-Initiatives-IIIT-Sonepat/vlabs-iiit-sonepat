import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picCcp1Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Set the PWM period",
  body: "The chip now holds the program shown on the bench. In a real lab you compile it with MPLAB XC8 and load it with a PICkit through the ICSP pins (MCLR, RB6 and RB7). Here the chip is programmed as soon as you press Play.\n`PR2 = 255` at 8 MHz sets the PWM frequency:\n$$f = \\frac{8\\text{ MHz}}{4 \\times 256} \\approx 7.8\\text{ kHz}$$\nThat is far too fast for the eye. The duty is still zero (`CCPR1L = 0`), so the LED is off.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "u1",
  schematic: picCcp1Diagrams[3],
};
