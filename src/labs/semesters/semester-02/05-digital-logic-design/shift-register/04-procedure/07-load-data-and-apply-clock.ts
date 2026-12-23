import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Load data and apply clock.",
  body: "Set D7–D0 = 1011 0100 (0xB4 = 180) on the input panel, then move CLK from 0 to 1. On that rising edge the register takes in all eight bits: Q7, Q5, Q4 and Q2 light up. Now change a data switch: nothing happens until the next rising edge of CLK.",
  show: stages[6],
  activeInputs: {
    CLK: 1,
    D0: 0,
    D1: 0,
    D2: 1,
    D3: 0,
    D4: 1,
    D5: 1,
    D6: 0,
    D7: 1,
  },
};
