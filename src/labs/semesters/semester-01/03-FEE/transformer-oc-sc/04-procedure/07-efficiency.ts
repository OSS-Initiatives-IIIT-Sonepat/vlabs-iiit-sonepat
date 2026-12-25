import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step07 as schematic } from "@/labs/schematics/semester-01/03-FEE/transformer-oc-sc";

export const step: SceneProcedureStep = {
  label: "Find efficiency and regulation.",
  body: "Put the two tests together. The core loss is 10.0 W and the full-load copper loss 8.0 W. At unity power factor the output is 230 W:\n$$\\eta = \\frac{230}{230 + 10 + 8} = 92.7\\%$$\nReferred to the secondary, $R_{02} = 8/2^2 = 2\\ \\Omega$. The regulation at unity power factor is:\n$$\\frac{I_2 R_{02}}{V_2} = \\frac{2 \\times 2}{115} = 3.48\\%$$",
  show: ["bb", "t1", "fg", "am_sc", "w_p2_gnd", "w_short", "vm_sc"],
  highlight: "t1",
  readings: { fg: "10.0 V, 50 Hz", am_sc: "1.00 A", vm_sc: "10.0 V" },
  schematic,
};
