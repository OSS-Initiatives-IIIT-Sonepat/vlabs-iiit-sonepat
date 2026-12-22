import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Connect LED output indicators",
  body: "Connect the Difference output (XOR pin 3) through a 330 Ω resistor to the anode of the green LED, and its cathode to GND. Connect the Borrow output (AND pin 3) through a 330 Ω resistor to the anode of the red LED, and its cathode to GND. The flat side of an LED is the cathode. The green LED shows D and the red LED shows Bout.",
  show: stages[3],
  activeInputs: {
    A: 0,
    B: 0,
  },
};
