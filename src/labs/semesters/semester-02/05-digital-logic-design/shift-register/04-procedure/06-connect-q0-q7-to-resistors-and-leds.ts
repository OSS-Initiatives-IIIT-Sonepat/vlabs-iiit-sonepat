import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Connect Q0–Q7 to resistors and LEDs.",
  body: "Connect the outputs Q0–Q7 (pins 2, 5, 6, 9, 12, 15, 16 and 19) to the resistors with green wires.",
  show: stages[5],
  activeInputs: {
    CLK: 0,
    D0: 0,
    D1: 0,
    D2: 0,
    D3: 0,
    D4: 0,
    D5: 0,
    D6: 0,
    D7: 0,
  },
};
