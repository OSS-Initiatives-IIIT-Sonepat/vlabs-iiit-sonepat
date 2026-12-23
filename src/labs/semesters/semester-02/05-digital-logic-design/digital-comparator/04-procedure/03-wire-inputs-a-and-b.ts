import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire inputs A and B.",
  body: "Input A (red) enters at column 2 and goes to XNOR pin 1, AND pin 1 and NOT pin 3. Input B (blue) enters at column 4 and goes to XNOR pin 2, NOT pin 1 and AND pin 5.",
  show: stages[2],
  activeInputs: {
    A: 0,
    B: 0,
  },
};
