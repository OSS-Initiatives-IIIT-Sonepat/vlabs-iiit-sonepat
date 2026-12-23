import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test all input combinations and record",
  body: "Apply all four input combinations: (A=0,B=0), (A=0,B=1), (A=1,B=0), (A=1,B=1). For each, note whether the LED is ON (logic 1) or OFF (logic 0) and compare it with the AND truth table. The LED lights only for A = B = 1.",
  show: stages[3],
  highlight: "led_and",
  activeInputs: { A: 1, B: 1 },
};
