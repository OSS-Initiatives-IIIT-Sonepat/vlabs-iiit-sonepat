import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Plan the layout and set up power rails",
  body: "Five ICs hold all four full adders: two 74HC86 (XOR), two 74HC08 (AND) and one 74HC32 (OR). Bit 0 uses gate 1 of every IC, bit 1 uses gate 2, and so on. Connect the 5 V supply to the top rails and link the top +5 V rail to the bottom one. The input panel has a switch for each bit of A and B, and one for the carry-in.",
  show: stages[0],
};
