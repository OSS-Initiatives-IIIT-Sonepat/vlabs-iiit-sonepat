import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LEDS } from "../components";
import { leds8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program the binary counter",
  body: "The chip now holds the counter program shown on the bench. In a real lab you compile it with Keil C51 and write the hex file into the chip with an ISP programmer. Here the chip is programmed as soon as you press Play.\n`count` goes up by one every half second and returns to 0 after `STOP`. `P1 = ~count` writes the inverted count, because a 0 on the pin lights the LED. Open Registers to see P1 in binary while it runs.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LEDS],
  highlight: "u1",
  schematic: leds8051Diagrams[4],
};
