import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LEDS } from "../components";
import { leds8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program the LFSR",
  body: "The chip now holds the shift register program shown on the bench. In a real lab you compile it with Keil C51 and write the hex file into the chip with an ISP programmer. Here the chip is programmed as soon as you press Play.\nEvery 0.2 s it takes bits 7, 5, 4 and 3 of the register, joins them with XOR (`^`) to make the feedback bit, shifts the register left and puts the new bit in at bit 0. The register starts at 0x01, so LED0 is on first.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LEDS],
  highlight: "u1",
  schematic: leds8051Diagrams[4],
};
