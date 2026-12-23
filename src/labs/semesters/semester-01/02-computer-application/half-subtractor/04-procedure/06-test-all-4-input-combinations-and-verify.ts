import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test all 4 input combinations and verify",
  body: "Apply all four input combinations with the switches and record both LEDs in the observation table. Expected: (0,0)→D=0,Bout=0; (0,1)→D=1,Bout=1 (borrow!); (1,0)→D=1,Bout=0; (1,1)→D=0,Bout=0.",
  show: stages[5],
  highlight: "led_borrow",
  activeInputs: {
    A: 0,
    B: 1,
  },
};
