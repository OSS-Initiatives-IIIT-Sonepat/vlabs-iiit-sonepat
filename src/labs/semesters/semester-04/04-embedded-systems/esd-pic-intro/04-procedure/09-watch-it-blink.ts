import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_PIC,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LED } from "../components";
import { introPicDiagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "9. Watch it blink",
  body: "The LED is on for half a second and off for half a second. The `#pragma config` lines are the chip's configuration bits: they are written once with the program and choose the internal oscillator, switch off the watchdog timer and keep MCLR as a reset pin.\nChange both delays to 100, press Program chip, and the blink gets five times faster.",
  show: [...SUPPLY, ...SYSTEM_PIC, ...LED],
  highlight: "led1",
  schematic: introPicDiagrams[3],
};
