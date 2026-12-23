import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test: B=0000 → P=0 (even parity).",
  body: "Set all four DIP switches LOW (0000). XOR chain: 0⊕0=0, 0⊕0=0, 0⊕0=0. P=0. LED is OFF. Total 1s in transmitted word (0000 0) = 0, which is even. Correct.",
  show: stages[7],
  activeInputs: {
    B3: 0,
    B2: 0,
    B1: 0,
    B0: 0,
  },
};
