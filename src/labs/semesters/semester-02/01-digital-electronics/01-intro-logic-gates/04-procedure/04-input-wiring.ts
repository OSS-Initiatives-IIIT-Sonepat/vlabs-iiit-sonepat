import { type SceneProcedureStep } from "@/labs/experiments/types";

import { BB, allIcIds, inputWireIds } from "../gates";

export const step: SceneProcedureStep = {
  label: "Wire the common inputs A and B.",
  body: "Use **red** wires for input $A$ (tie point at column 1) and **blue** wires for input $B$ (tie point at column 2). Each wire goes from one IC to the next, so every gate gets the same $A$ and $B$ and the wires stay short. The NOT gate has only input $A$. Set each input to logic 0 (GND) or logic 1 (+5 V) from the input panel.",
  show: [BB, ...allIcIds, ...inputWireIds],
  highlight: "w_a_and",
  activeInputs: { A: 0, B: 0 },
};
