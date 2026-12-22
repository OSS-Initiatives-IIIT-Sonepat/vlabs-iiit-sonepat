import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Build and wire FA1, FA2, FA3",
  body: "Repeat the full adder with gate 2 (A1, B1), gate 3 (A2, B2) and gate 4 (A3, B3) of each IC. The carry-out of each stage is the carry-in of the next: this is the carry-ripple chain. Connect the green LEDs for S1, S2 and S3, and the yellow LED for the final carry C4.",
  show: stages[2],
  highlight: "or_c",
  activeInputs: {
    A3: 0,
    A2: 0,
    A1: 0,
    A0: 0,
    B3: 0,
    B2: 0,
    B1: 0,
    B0: 0,
    Cin: 0,
  },
};
