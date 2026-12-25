import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { picRd0Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program the timer and the interrupt",
  body: "The chip now holds the program shown on the bench. In a real lab you compile it with MPLAB XC8 and load it with a PICkit through the ICSP pins (MCLR, RB6 and RB7). Here the chip is programmed as soon as you press Play.\n`main()` starts Timer0 and enables its interrupt, then does nothing in an empty loop. When the timer overflows, the chip leaves the loop by itself and runs `isr()`, which clears the flag, reloads the timer and toggles the LED. The first overflow comes after a full count from 0, about 2.1 s; from then on it comes every 0.5 s.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: picRd0Diagrams[3],
};
