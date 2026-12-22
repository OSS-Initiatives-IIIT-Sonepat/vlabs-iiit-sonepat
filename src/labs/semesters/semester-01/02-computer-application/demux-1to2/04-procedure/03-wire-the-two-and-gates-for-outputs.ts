import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Insert the AND gates and the output LEDs",
  body: "Insert the 74HC08 and power it. AND gate 1 (pins 1, 2 → 3) makes Y0 = I·S'. Connect pin 3 through a 330 Ω resistor to the green LED (Y0). AND gate 2 (pins 4, 5 → 6) makes Y1 = I·S. Connect pin 6 through a 330 Ω resistor to the yellow LED (Y1). Both cathodes go to GND.",
  show: stages[2],
  highlight: "and1",
};
