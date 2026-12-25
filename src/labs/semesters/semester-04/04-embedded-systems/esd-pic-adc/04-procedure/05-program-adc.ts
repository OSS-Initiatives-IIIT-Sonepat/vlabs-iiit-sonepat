import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { DIVIDER, LED } from "../components";
import { adcPicDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program the ADC",
  body: "The chip now holds the program shown on the bench. In a real lab you compile it with MPLAB XC8 and load it with a PICkit through the ICSP pins (MCLR, RB6 and RB7). Here the chip is programmed as soon as you press Play.\nSetting `GO` starts a conversion, and the chip clears it when the result is ready. The 10-bit result sits in two registers, `ADRESH` and `ADRESL`, and the program joins them into `v`:\n$$v = \\frac{2.5}{5} \\times 1024 = 512$$\nThe LED turns on only when v is **above** 512, so here it stays off, right at the threshold. (The chip may read 511: one count is only 5 mV.)",
  show: [...SUPPLY, ...SYSTEM_PIC, ...DIVIDER, ...LED],
  highlight: "u1",
  schematic: adcPicDiagrams[4],
};
