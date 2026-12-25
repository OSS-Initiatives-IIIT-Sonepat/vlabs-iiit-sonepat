import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picRd0Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Blink at 8 MHz",
  body: "The chip now holds the program shown on the bench. In a real lab you compile it with MPLAB XC8 and load it with a PICkit through the ICSP pins (MCLR, RB6 and RB7). Here the chip is programmed as soon as you press Play.\n`OSCCON = 0x70` selects the 8 MHz clock. `_XTAL_FREQ` tells the compiler that the clock is 8 MHz, and `__delay_ms()` works out its loops from it. The LED is on for 0.5 s and off for 0.5 s: one full blink takes 1.0 s.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: picRd0Diagrams[3],
};
