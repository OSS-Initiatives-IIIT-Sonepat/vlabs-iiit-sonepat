import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test with selected binary additions",
  body: "Test the following additions and verify the binary outputs: (a) 0001 + 0001 = 0010 (1+1=2); (b) 0111 + 0001 = 1000 (7+1=8, tests carry ripple through 3 stages); (c) 1111 + 0001 = 10000 (15+1=16, S=0000, C4=1); (d) 0101 + 0011 = 1000 (5+3=8); (e) 1010 + 0110 = 10000 (10+6=16, C4=1). Record binary inputs and observed LED outputs for each.",
  show: stages[4],
  highlight: "led_s1",
  activeInputs: {
    A3: 0,
    A2: 1,
    A1: 0,
    A0: 1,
    B3: 0,
    B2: 0,
    B1: 1,
    B0: 1,
    Cin: 0,
  },
};
