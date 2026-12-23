import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test: A=1, B=1 → EQ=1.",
  body: "Set A=1, B=1. XNOR(1,1)=1 → yellow LED ON. GT and LT outputs are both LOW. Record all four test results in the observation table.",
  show: stages[8],
  highlight: "led_eq",
  activeInputs: {
    A: 1,
    B: 1,
  },
};
