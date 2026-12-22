import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire the OR gate for output Y",
  body: "Insert the 74HC32 and power it. OR gate 1 (pins 1, 2 → 3): connect A·S' (74HC08 pin 3) to pin 1 and B·S (74HC08 pin 6) to pin 2. The output Y = A·S' + B·S appears on pin 3. Connect pin 3 through a 330 Ω resistor to the anode of the green LED, and the cathode to GND. The LED lights when Y = 1.",
  show: stages[3],
  highlight: "or1",
};
