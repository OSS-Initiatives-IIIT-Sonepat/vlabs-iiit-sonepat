import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Place xor2 at column 18 (B1 ⊕ B0).",
  body: "Insert a second 74HC86 at column 18 and power it. Its first gate makes the XOR of B1 and B0.",
  show: stages[2],
  highlight: "xor2",
};
