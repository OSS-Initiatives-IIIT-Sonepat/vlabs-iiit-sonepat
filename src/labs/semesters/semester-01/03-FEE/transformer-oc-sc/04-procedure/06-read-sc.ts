import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step06 as schematic } from "@/labs/schematics/semester-01/03-FEE/transformer-oc-sc";

export const step: SceneProcedureStep = {
  label: "Raise the voltage to full-load current.",
  body: "Raise the supply slowly until the primary current is the full-load value $I_{sc} = 1.00$ A. Only $V_{sc} = 10.0$ V is needed. A wattmeter in the supply lead would read $W_{sc} = 8.0$ W. From these:\n$$Z_{01} = \\frac{10.0}{1.00} = 10\\ \\Omega$$\n$$R_{01} = \\frac{8.0}{1.00^2} = 8\\ \\Omega$$\n$$X_{01} = \\sqrt{10^2 - 8^2} = 6\\ \\Omega$$",
  show: ["bb", "t1", "fg", "am_sc", "w_p2_gnd", "w_short", "vm_sc"],
  highlight: "am_sc",
  readings: { fg: "10.0 V, 50 Hz", am_sc: "1.00 A", vm_sc: "10.0 V" },
  schematic,
};
