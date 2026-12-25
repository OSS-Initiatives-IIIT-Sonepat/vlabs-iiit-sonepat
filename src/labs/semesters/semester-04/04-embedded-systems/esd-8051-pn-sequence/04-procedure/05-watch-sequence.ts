import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LEDS } from "../components";
import { leds8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Watch the sequence repeat",
  body: "Follow the four LEDs. The 1 moves left for three steps: 0001, 0010, 0100, 1000. Then the first feedback bit comes in. After 7 steps the register is 0x8E and the LEDs show 1110.\nOpen Registers to see all eight bits (P1 holds them inverted). The pattern looks random, yet it repeats exactly after\n$$2^8 - 1 = 255\\text{ steps}$$\nand the register never reaches 0x00.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LEDS],
  highlight: "led1",
  schematic: leds8051Diagrams[4],
};
