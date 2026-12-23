import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Place xor1 at column 8 (B3 ⊕ B2).",
  body: "Insert a 74HC86 across the centre gap at column 8, notch to the right, with pin 14 on +5 V and pin 7 on GND. Its first gate makes the XOR of the two most-significant bits B3 and B2.",
  show: stages[1],
  highlight: "xor1",
};
