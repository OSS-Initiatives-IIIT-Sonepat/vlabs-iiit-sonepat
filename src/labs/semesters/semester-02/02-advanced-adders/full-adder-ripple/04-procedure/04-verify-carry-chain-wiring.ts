import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Verify carry chain wiring",
  body: "Trace the carry chain through the 74HC32: C1 on pin 3, C2 on pin 6, C3 on pin 8 and C4 on pin 11. Each goes to the second XOR and the second AND of the next bit. Any break in this chain makes all higher bits wrong. It is the most common wiring error in a ripple adder.",
  show: stages[3],
  highlight: "or_c",
  activeInputs: {
    A3: 1,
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
