import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test: A=0, B=1 → LT=1.",
  body: "Set A=0, B=1. XNOR(0,1)=0 → yellow OFF. AND1(0, NOT1=0)=0 → red OFF. AND2(NOT0=1, 1)=1 → green LED ON. A < B.",
  show: stages[7],
  highlight: "led_lt",
  activeInputs: {
    A: 0,
    B: 1,
  },
};
