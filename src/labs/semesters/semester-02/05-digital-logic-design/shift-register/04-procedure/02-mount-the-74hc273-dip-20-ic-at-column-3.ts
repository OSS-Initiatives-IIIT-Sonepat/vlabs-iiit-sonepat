import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Mount the 74HC273 DIP-20 IC at column 12.",
  body: "Insert the 74HC273 across the centre gap at columns 12–21, notch to the right: pins 1–10 are on the upper side and pins 11–20 on the lower side. Connect pin 20 (VCC) to the bottom +5 V rail and pin 10 (GND) to the top GND rail. Data and output pins are mixed on both sides, so check the pin numbers.",
  show: stages[1],
  highlight: "reg8",
};
