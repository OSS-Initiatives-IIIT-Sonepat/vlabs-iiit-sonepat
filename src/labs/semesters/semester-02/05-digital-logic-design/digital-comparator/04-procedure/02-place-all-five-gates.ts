import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Place the three ICs.",
  body: "Insert three ICs across the centre gap, notch to the right: 74HC7266 XNOR at column 8 (A = B), 74HC04 NOT at column 18 (gate 1 makes B', gate 2 makes A') and 74HC08 AND at column 28 (gate 1 makes A·B', gate 2 makes A'·B). Connect pin 14 of each IC to +5 V and pin 7 to GND.",
  show: stages[1],
  highlight: "xnor1",
};
