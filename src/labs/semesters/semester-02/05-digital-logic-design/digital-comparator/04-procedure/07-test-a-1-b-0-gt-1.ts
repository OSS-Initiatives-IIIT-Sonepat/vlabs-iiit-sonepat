import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test: A=1, B=0 → GT=1.",
  body: "Set A=1, B=0. XNOR(1,0)=0 → yellow OFF. AND1(1, NOT0=1)=1 → red LED ON. AND2(NOT1=0, 0)=0 → green OFF. A > B.",
  show: stages[6],
  highlight: "led_gt",
  activeInputs: {
    A: 1,
    B: 0,
  },
};
