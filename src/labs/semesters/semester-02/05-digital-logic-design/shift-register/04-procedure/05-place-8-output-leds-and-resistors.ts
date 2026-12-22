import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Place 8 output LEDs and resistors.",
  body: "Place eight 330 Ω resistors, each with its LED anode in the resistor's right-hand column. Q0–Q3 are in the top bank from left to right, Q4–Q7 in the bottom bank. The LED cathodes go to the GND rails.",
  show: stages[4],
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
