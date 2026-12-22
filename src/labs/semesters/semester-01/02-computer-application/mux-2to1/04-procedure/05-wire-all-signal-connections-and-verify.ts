import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire all signal connections and verify",
  body: "Trace all connections: A → 74HC08 pin 1; B → pin 4; S → 74HC04 pin 1 and 74HC08 pin 5; S' (74HC04 pin 2) → 74HC08 pin 2. Now keep S = 0 and switch A between 0 and 1: the LED follows A. B makes no difference.",
  show: stages[4],
  activeInputs: { S: 0, A: 1, B: 0 },
};
