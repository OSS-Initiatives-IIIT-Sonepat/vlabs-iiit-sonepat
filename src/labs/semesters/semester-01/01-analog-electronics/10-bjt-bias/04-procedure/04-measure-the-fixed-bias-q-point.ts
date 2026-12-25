import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Measure the fixed-bias Q-point.",
  body: "Power on (12 V) and record $I_C$ and $V_{CE}$. First calculate what to expect in the active region, for $\\beta = 200$:\n$$I_B = \\frac{12 - 0.7}{470\\text{ k}\\Omega} = 24\\ \\mu\\text{A}$$\n$$I_C = 200 \\times 24\\ \\mu\\text{A} = 4.8\\text{ mA}$$\nBut $R_C$ cannot pass that much. Its limit is\n$$I_{C(max)} = \\frac{12 - 0.2}{4.7\\text{ k}\\Omega} = 2.5\\text{ mA}$$\nSo the transistor **saturates**: the meters read about 2.5 mA and 0.1 V. Power off before Phase B.",
  show: [
    "bb",
    "psu",
    "dmm",
    "q_a",
    "r_b",
    "r_c1",
    "w_vcc_rb",
    "w_ea_gnd",
    "vm_a",
  ],
};
