import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { INPUT, LED } from "../components";
import { ioPicDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program and press the button",
  body: "The chip now holds the program shown on the bench. In a real lab you compile it with MPLAB XC8 and load it with a PICkit through the ICSP pins (MCLR, RB6 and RB7). Here the chip is programmed as soon as you press Play.\n`ADCON1 = 0x0F` makes every pin digital. `TRISB0 = 1` makes RB0 an input and `TRISD0 = 0` makes RD0 an output. The loop then copies RB0 to RD0 again and again.\nPress Play, then press and hold the button on the bench: RB0 goes to 5 V and the LED turns on.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...INPUT, ...LED],
  highlight: "btn1",
  schematic: ioPicDiagrams[4],
};
