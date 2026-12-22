import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Insert the 2N7000 MOSFET.",
  body: "Insert the 2N7000 so that its pins fall in columns 26, 27 and 28 of row c. With the flat face towards you, the 2N7000 pins are Source (column 26), Gate (column 27) and Drain (column 28).",
  show: ["bb", "psu", "vgg", "m1"],
  highlight: "m1",
};
