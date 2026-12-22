import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Prepare breadboard and power rails",
  body: "Connect the 5 V regulated supply to the top rails: red (+) to +5 V and blue (−) to ground. Link the top +5 V rail to the bottom one. The inputs come from an input panel with two switches, A and B: up is logic 1 (+5 V), down is logic 0 (0 V).",
  show: stages[0],
};
