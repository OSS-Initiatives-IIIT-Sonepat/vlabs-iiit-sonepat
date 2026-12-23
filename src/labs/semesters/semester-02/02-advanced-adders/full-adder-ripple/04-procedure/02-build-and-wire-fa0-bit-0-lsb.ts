import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Build and wire FA0 (bit 0, LSB)",
  body: "Insert the five ICs, notch to the right, and power each: pin 14 → +5 V, pin 7 → GND. Bit 0 uses gate 1 of each: the first XOR makes P0 = A0⊕B0 and the second makes S0 = P0⊕C0. The first AND makes A0·B0, the second makes P0·C0, and the OR gate adds them into C1 = A0·B0 + P0·C0. Keep the carry-in C0 at 0. Connect the green LED for S0.",
  show: stages[1],
  highlight: "xor_p",
  activeInputs: { A0: 1, B0: 0, Cin: 0 },
};
