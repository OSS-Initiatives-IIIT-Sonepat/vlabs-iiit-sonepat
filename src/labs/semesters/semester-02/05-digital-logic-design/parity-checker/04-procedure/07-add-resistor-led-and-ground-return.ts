import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Add resistor, LED, and ground return.",
  body: "Place a 330 Ω resistor at columns 38–41 and a green LED with its anode in the resistor's right-hand column. Connect pin 3 of xor3 to the resistor and the LED cathode to the GND rail. The LED shows P.",
  show: stages[6],
  activeInputs: {
    B3: 0,
    B2: 0,
    B1: 0,
    B0: 0,
  },
};
