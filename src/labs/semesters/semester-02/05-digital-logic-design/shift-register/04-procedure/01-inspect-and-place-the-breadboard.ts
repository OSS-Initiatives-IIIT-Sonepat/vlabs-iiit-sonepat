import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Inspect and place the breadboard.",
  body: "Place the breadboard on a clean, dry surface. Connect the +5 V supply to the top rails (red = +5 V, blue = GND) and link the top rails to the bottom rails. The centre gap keeps the two rows of pins of the DIP-20 IC apart.",
  show: stages[0],
};
