import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test: A=0, B=0 → EQ=1.",
  body: "Set A=0, B=0. XNOR(0,0)=1 → yellow LED ON. AND1(0, NOT0=1)=0 → red OFF. AND2(NOT0=1, 0)=0 → green OFF. A equals B.",
  show: stages[5],
  highlight: "led_eq",
  activeInputs: {
    A: 0,
    B: 0,
  },
};
