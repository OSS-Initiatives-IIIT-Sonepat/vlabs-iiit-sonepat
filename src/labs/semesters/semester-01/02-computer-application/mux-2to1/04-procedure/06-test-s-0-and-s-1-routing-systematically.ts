import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Test S=0 and S=1 routing systematically",
  body: "Set S = 1. Now the LED follows B and ignores A. Go through all eight combinations. For S=0, Y should equal A: (A=0,B=0)→0, (A=0,B=1)→0, (A=1,B=0)→1, (A=1,B=1)→1. For S=1, Y should equal B: (A=0,B=0)→0, (A=0,B=1)→1, (A=1,B=0)→0, (A=1,B=1)→1. Record all observations.",
  show: stages[5],
  highlight: "led_out",
  activeInputs: { S: 1, A: 0, B: 1 },
};
