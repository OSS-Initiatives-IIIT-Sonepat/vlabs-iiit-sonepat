import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step04 as schematic } from "@/labs/schematics/semester-01/03-FEE/transformer-oc-sc";

export const step: SceneProcedureStep = {
  label: "Apply rated voltage and read I0.",
  body: "Raise the supply to the rated 115 V. The no-load current is $I_0 = 0.20$ A. A wattmeter in the supply lead would read $W_0 = 10.0$ W. From these three numbers:\n$$\\cos\\phi_0 = \\frac{10}{115 \\times 0.20} = 0.435$$\n$$I_w = 0.20 \\times 0.435 = 87.0\\text{ mA}$$\n$$I_\\mu = \\sqrt{0.20^2 - 0.087^2} = 180\\text{ mA}$$\n$$R_0 = \\frac{115}{0.087} = 1.32\\text{ k}\\Omega$$\n$$X_0 = \\frac{115}{0.180} = 639\\ \\Omega$$",
  show: ["bb", "t1", "fg", "am_oc", "w_s2_gnd", "vm_oc"],
  highlight: "vm_oc",
  readings: { fg: "115 V, 50 Hz", am_oc: "0.20 A", vm_oc: "115 V" },
  schematic,
};
