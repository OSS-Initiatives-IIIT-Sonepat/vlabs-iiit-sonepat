import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Set up the breadboard and power supply",
  body: "Connect the 5 V supply to the top rails of the breadboard and link the top +5 V rail to the bottom one. The inputs A and B come from an input panel with one switch each: up gives +5 V (logic 1), down gives 0 V (logic 0). Input A enters the board at column 2 and input B at column 4.",
  show: stages[0],
};
