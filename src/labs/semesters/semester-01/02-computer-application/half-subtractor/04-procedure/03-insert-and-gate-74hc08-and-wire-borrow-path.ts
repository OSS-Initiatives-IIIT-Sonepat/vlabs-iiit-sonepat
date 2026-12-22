import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Insert AND gate (74HC08) for the Borrow",
  body: "Insert the 74HC08 and power it: pin 14 → +5 V, pin 7 → GND. AND gate 1 uses pins 1, 2 → 3. Connect input B to pin 2. Pin 1 stays free for A', which is wired in step 5. The Borrow output Bout = A'·B will appear on pin 3.",
  show: stages[2],
  highlight: "and1",
};
