import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { ADC, DIVIDER, ADC_POWER, BUS } from "../components";
import { adc8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program and read the ADC",
  body: "The chip now holds the program shown on the bench. In a real lab you compile it with Keil C51 and write the hex file into the chip with an ISP programmer. Here the chip is programmed as soon as you press Play.\nIt pulses `ADC_WR` to start a conversion and waits until `ADC_INTR` goes LOW. Then it takes `ADC_RD` LOW, reads the eight data bits through P1, and copies the result to P2.\nOpen Registers and look at P2. At VIN+ = 2.5 V it shows 1000 0000:\n$$\\text{code} = \\frac{2.5}{5} \\times 256 = 128$$",
  show: [...SUPPLY, ...ADC, ...SYSTEM_8051, ...DIVIDER, ...ADC_POWER, ...BUS],
  highlight: "u2",
  schematic: adc8051Diagrams[5],
};
