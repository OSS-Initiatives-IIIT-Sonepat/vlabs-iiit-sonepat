import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Add resistors, LEDs, and wire outputs.",
  body: "Place a 330 Ω resistor and an LED for each output, on the right: yellow for A = B (from XNOR pin 3), red for A > B (from AND pin 3) and green for A < B (from AND pin 6). Connect all LED cathodes to the GND rail.",
  show: stages[4],
  activeInputs: {
    A: 0,
    B: 0,
  },
};
