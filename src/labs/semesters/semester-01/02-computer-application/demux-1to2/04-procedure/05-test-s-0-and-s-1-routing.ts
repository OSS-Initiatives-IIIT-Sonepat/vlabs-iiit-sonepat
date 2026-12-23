import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test S=0 and S=1 routing",
  body: "Set S = 1 and keep I = 1: the green LED goes out and the yellow LED (Y1) lights. Test all four combinations. S=0: Y0 follows I and Y1 stays 0. S=1: Y1 follows I and Y0 stays 0. Record all LED states in the observation table. Only one LED can be ON at a time, and only when I = 1.",
  show: stages[4],
  highlight: "led_y1",
  activeInputs: { S: 1, I: 1 },
};
