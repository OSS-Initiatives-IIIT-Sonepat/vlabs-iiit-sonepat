import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Tie MR_bar HIGH and wire CLK.",
  body: "Connect a red wire from the +5 V rail to pin 1 (MR_bar): this switches the reset off. Connect an orange wire from column 1 to pin 11 (CLK). The clock comes from the CLK switch of the input panel; moving it from 0 to 1 is one rising edge.",
  show: stages[2],
  activeInputs: {
    CLK: 0,
  },
};
