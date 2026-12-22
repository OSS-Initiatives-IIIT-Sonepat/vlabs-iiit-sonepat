import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Set up breadboard and power supply",
  body: "Connect the 5 V supply to the top rails of the breadboard and link the top +5 V rail to the bottom one. The three ICs go in one at a time as they are needed, each across the centre groove with the notch to the right. The inputs come from an input panel with a switch for S (select), A and B (data): up is logic 1, down is logic 0.",
  show: stages[0],
};
