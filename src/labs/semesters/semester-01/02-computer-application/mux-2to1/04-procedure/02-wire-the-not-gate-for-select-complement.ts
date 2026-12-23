import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire the NOT gate for select complement",
  body: "Insert the 74HC04 and power it: pin 14 → +5 V, pin 7 → GND. Connect the select input S to pin 1. The complement S' appears on pin 2: it is LOW when S is HIGH and HIGH when S is LOW.",
  show: stages[1],
  highlight: "not1",
};
