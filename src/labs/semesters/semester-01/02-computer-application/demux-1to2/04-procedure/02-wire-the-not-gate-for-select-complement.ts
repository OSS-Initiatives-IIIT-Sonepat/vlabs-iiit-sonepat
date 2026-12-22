import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire the NOT gate for select complement",
  body: "Insert the 74HC04 across the centre groove, notch to the right, and power it: pin 14 → +5 V, pin 7 → GND. NOT gate 1 (pin 1→2): connect the select input S to pin 1. The complement S' appears on pin 2. It turns on the Y0 path when S = 0.",
  show: stages[1],
  highlight: "not1",
};
