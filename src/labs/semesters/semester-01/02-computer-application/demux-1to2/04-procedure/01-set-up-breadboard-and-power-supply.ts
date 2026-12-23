import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Set up breadboard and power supply",
  body: "Connect the 5 V regulated supply to the top rails of the breadboard and link the top +5 V rail to the bottom one. The inputs come from an input panel with a switch for S (select) and one for I (data): up is logic 1, down is logic 0.",
  show: stages[0],
};
