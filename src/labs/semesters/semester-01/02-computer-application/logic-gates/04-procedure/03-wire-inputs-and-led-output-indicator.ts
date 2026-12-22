import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire inputs and LED output indicator",
  body: "Connect input A to pin 1 and input B to pin 2 of the AND gate. Connect pin 3 (output) through a 330 Ω current-limiting resistor to the anode of an LED, and the LED cathode to ground. The LED lights when the gate output is logic 1.",
  show: stages[2],
  highlight: "r_and",
  activeInputs: { A: 0, B: 0 },
};
