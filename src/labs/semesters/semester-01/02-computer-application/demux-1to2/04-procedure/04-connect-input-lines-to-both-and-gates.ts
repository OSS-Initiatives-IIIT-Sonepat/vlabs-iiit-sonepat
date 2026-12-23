import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Connect input lines to both AND gates",
  body: "Data input I goes to both AND gates: pin 1 and pin 4 of the 74HC08. S' (74HC04 pin 2) goes to pin 2. The select S goes to the NOT gate and also straight to pin 5. With S = 0 and I = 1 only the green LED (Y0) lights.",
  show: stages[3],
  activeInputs: {
    S: 0,
    I: 1,
  },
};
