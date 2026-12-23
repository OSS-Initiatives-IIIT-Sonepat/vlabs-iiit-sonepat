import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire the four data inputs.",
  body: "The four data bits enter at columns 2 (B3), 3 (B2), 4 (B1) and 5 (B0). B3 goes to pin 1 and B2 to pin 2 of xor1. B1 goes to pin 1 and B0 to pin 2 of xor2. The input panel has one switch for each bit.",
  show: stages[4],
  activeInputs: {
    B3: 0,
    B2: 0,
    B1: 0,
    B0: 0,
  },
};
