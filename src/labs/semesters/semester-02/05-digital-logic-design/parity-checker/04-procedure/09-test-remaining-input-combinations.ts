import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test remaining input combinations.",
  body: "Test B=1010 (P=0, 2 ones already even), B=1011 (P=1, 3 ones made even), B=1111 (P=0). Record your LED observations and compare with the expected truth table.",
  show: stages[8],
  highlight: "led_p",
  activeInputs: {
    B3: 1,
    B2: 0,
    B1: 1,
    B0: 1,
  },
};
