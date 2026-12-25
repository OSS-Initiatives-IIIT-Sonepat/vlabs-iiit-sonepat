import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LADDER, BITS, METER } from "../components";
import { dac8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Program the ramp",
  body: "The chip now holds the ramp program shown on the bench. In a real lab you compile it with Keil C51 and write the hex file into the chip with an ISP programmer. Here the chip is programmed as soon as you press Play.\n`level` counts from 0 to 15 and is written to P1 every 0.1 s. Each step adds about\n$$\\frac{5}{16} \\approx 0.31\\text{ V}$$\nso the meter climbs from about 0.1 V to 4.63 V and drops back. Code 8 gives about 2.43 V. That is slightly less than the ideal 2.50 V, because the 2.2 kΩ pull-up adds to the 20 kΩ of its bit. To hold one level, change the loop to write a fixed number, for example `P1 = 8;`.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LADDER, ...BITS, ...METER],
  highlight: "vm",
  schematic: dac8051Diagrams[6],
};
