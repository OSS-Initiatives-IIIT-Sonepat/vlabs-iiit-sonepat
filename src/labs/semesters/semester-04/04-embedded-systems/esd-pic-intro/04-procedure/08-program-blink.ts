import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { introPicDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "8. Program: blink RD0",
  body: "The chip now holds the blink program shown on the bench. In a real lab you compile it with MPLAB XC8 and load it with a PICkit through the ICSP pins (MCLR, RB6 and RB7). Here the chip is programmed as soon as you press Play.\n`OSCCON = 0x70` picks the 8 MHz clock. `TRISD0 = 0` makes RD0 an output. Then `LATD0 = 1` lights the LED, `__delay_ms(500)` waits half a second, and `LATD0 = 0` turns it off.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: introPicDiagrams[3],
};
