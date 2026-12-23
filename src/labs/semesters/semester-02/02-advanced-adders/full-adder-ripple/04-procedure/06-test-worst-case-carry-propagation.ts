import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test worst-case carry propagation",
  body: "Set A = 0111 (0,1,1,1) and B = 0001 (0,0,0,1). The carry must propagate from bit 0 through bits 1, 2, and 3. Expected result: 0111 + 0001 = 1000 (S = 1000, C4 = 0). Verify all four Sum LEDs and C4. Then try A = 1111, B = 0001: expected S = 0000 with C4 = 1. These worst-case patterns exercise the full carry ripple chain and are the critical test vectors for RCA validation.",
  show: stages[5],
  highlight: "led_s3",
  activeInputs: {
    A3: 0,
    A2: 1,
    A1: 1,
    A0: 1,
    B3: 0,
    B2: 0,
    B1: 0,
    B0: 1,
    Cin: 0,
  },
};
