import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Inspect and place the breadboard.",
  body: "Place the breadboard on a clean, dry surface. Connect the +5 V supply to the top rails (red = +5 V, blue = GND) and link the top +5 V rail to the bottom one.",
  show: stages[0],
};
