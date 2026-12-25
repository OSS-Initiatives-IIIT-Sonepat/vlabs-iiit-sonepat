import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LEDS, BUTTON } from "../components";
import { upDown8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program the up/down counter",
  body: "The chip now holds the up/down counter shown on the bench. In a real lab you compile it with Keil C51 and write the hex file into the chip with an ISP programmer. Here the chip is programmed as soon as you press Play.\nEvery 0.3 s the program looks at `DIR`, the button pin. It is 1 while the button is released, so `count++` runs and the LEDs count up: 0, 1, 2, 3 and so on. `count &= 0x0F` keeps the low four bits, so 15 is followed by 0.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LEDS, ...BUTTON],
  highlight: "led0",
  schematic: upDown8051Diagrams[5],
};
