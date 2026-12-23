import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Think about the carry ripple delay",
  body: "In a real 74HC circuit each gate needs about 7 ns, so the carry takes about 14 ns per stage. For 0111 + 0001 the last sum bit is ready only after the carry has passed all the stages: 4 × 14 ns = 56 ns. On an oscilloscope this is the time between the edge of A0 and the edge of S3. Move the A0 switch here and watch S3 change with it.",
  show: stages[6],
  highlight: "led_s3",
  activeInputs: {
    A3: 0,
    A2: 1,
    A1: 1,
    A0: 1,
    B3: 0,
    B2: 0,
    B1: 0,
    B0: 1,
    Cin: 0,
  },
};
