import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire the two AND gates",
  body: "Insert the 74HC08 and power it. AND gate 1 (pins 1, 2 → 3): connect data input A to pin 1 and S' (74HC04 pin 2) to pin 2, so A·S' appears on pin 3. AND gate 2 (pins 4, 5 → 6): connect data input B to pin 4 and S to pin 5, so B·S appears on pin 6. These are the two product terms of the MUX expression.",
  show: stages[2],
  highlight: "and1",
};
