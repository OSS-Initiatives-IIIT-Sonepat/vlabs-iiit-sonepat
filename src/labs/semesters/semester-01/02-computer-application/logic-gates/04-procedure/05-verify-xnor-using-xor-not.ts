import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Verify XNOR using XOR + NOT",
  body: "Insert the 74HC86 (XOR) and the 74HC04 (NOT). A and B are handed on from the 74HC08. To make XNOR, take the XOR output (pin 3 of the 74HC86) to an unused NOT gate (pin 3 of the 74HC04) and its output (pin 4) to an LED. Test all four combinations: the XNOR LED is always the opposite of the XOR LED, ON only for (0,0) and (1,1).",
  show: stages[4],
  highlight: "led_xnor",
  activeInputs: { A: 1, B: 1 },
};
