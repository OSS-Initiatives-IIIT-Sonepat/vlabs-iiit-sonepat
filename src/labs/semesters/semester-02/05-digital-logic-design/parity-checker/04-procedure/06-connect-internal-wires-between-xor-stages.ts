import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Connect internal wires between XOR stages.",
  body: "Orange wire: xor1 output Y → xor3 input A. Purple wire: xor2 output Y → xor3 input B. These carry the two partial parity results to the final stage.",
  show: stages[5],
  activeInputs: {
    B3: 0,
    B2: 0,
    B1: 0,
    B0: 0,
  },
};
