import { type SceneProcedureStep } from "@/labs/experiments/types";

import { stages } from "../components";

export const step: SceneProcedureStep = {
  label: "Document and compare all truth tables",
  body: "Add the 74HC32 (OR), 74HC00 (NAND) and 74HC02 (NOR) in the same way. On the 74HC02 the output is pin 1 and the inputs are pins 2 and 3. Now all seven gates see the same A and B. Go through the four combinations, fill in all seven truth tables and compare them with theory. If an LED is wrong, check the notch, the VCC and GND wires, and that no input is left unconnected.",
  show: stages[5],
  highlight: "led_nor",
  activeInputs: { A: 0, B: 0 },
};
