import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { intro8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "8. Program: blink P1.0",
  body: "The chip now holds the blink program shown on the bench. In a real lab you compile it with Keil C51 and write the hex file into the chip with an ISP programmer. Here the chip is programmed as soon as you press Play.\n`sbit LED = P1^0` gives pin P1.0 a name. `delay()` counts in two loops, tuned to about 1 ms per round at 11.0592 MHz. Then `LED = 0` pulls the pin LOW and the LED lights, and `LED = 1` lets go and it turns off.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LED],
  highlight: "led1",
  schematic: intro8051Diagrams[4],
};
