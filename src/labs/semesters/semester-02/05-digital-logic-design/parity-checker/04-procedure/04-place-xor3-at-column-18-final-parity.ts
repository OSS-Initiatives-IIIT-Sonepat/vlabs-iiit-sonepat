import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Place xor3 at column 28 (final parity).",
  body: "Insert a third 74HC86 at column 28 and power it. Its first gate makes the even parity bit P = (B3⊕B2) ⊕ (B1⊕B0).",
  show: stages[3],
  highlight: "xor3",
};
