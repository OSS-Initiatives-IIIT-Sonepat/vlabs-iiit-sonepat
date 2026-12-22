import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Connect internal wires.",
  body: "Orange wire: B' from NOT pin 2 → AND pin 2, which completes A·B' (A > B). Purple wire: A' from NOT pin 4 → AND pin 4, which completes A'·B (A < B).",
  show: stages[3],
  activeInputs: {
    A: 0,
    B: 0,
  },
};
