import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Wire the data inputs D0–D7.",
  body: "D0–D7 enter at columns 2–9 and go to pins 3, 4, 7, 8, 13, 14, 17 and 18. Red wires carry the even bits, blue wires the odd bits. The input panel has a switch for each bit.",
  show: stages[3],
  activeInputs: {
    CLK: 0,
    D0: 0,
    D1: 0,
    D2: 0,
    D3: 0,
    D4: 0,
    D5: 0,
    D6: 0,
    D7: 0,
  },
};
