import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Insert and power the first IC (74HC08 AND)",
  body: "Insert the 74HC08 DIP-14 IC across the centre groove with the notch to the right, so pins 1–7 are on the upper side and pins 8–14 on the lower side. Connect pin 14 (VCC) to the +5 V rail and pin 7 (GND) to the ground rail. The 74HC08 contains four AND gates; gate 1 (pins 1, 2 inputs; pin 3 output) is used here.",
  show: stages[1],
  highlight: "and1",
};
