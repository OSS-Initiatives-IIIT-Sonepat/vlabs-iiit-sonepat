import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step07 as schematic } from "@/labs/schematics/semester-01/03-FEE/maximum-power-transfer";

export const step: SceneProcedureStep = {
  label: "Replace the load with 220 Ω.",
  body: "Swap the load for $220\\ \\Omega$. Now the voltage goes up, but the current falls by more:\n$$I_L = \\frac{9}{320} = 28.1\\text{ mA}$$\n$$V_L = 0.0281 \\times 220 = 6.19\\text{ V}$$\n$$P_L = 6.19 \\times 28.1 = 174.0\\text{ mW}$$\nAgain less than with the matched load.",
  show: ["bb", "psu", "rs", "w_v_rs", "rl220", "w_rl_gnd", "am", "vm"],
  highlight: "rl220",
  readings: { psu: "9.00 V", am: "28.1 mA", vm: "6.19 V" },
  schematic,
};
