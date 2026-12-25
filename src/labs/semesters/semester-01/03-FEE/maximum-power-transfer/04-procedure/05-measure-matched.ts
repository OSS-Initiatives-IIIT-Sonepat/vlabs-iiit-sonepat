import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step05 as schematic } from "@/labs/schematics/semester-01/03-FEE/maximum-power-transfer";

export const step: SceneProcedureStep = {
  label: "Measure the matched load.",
  body: "Connect the ammeter from column 9 to column 16 and the voltmeter across the load. The load equals the source resistance, so it gets half of the voltage:\n$$I_L = \\frac{9}{100 + 100} = 45.0\\text{ mA}$$\n$$V_L = 0.045 \\times 100 = 4.50\\text{ V}$$\n$$P_L = 4.50 \\times 45.0 = 202.5\\text{ mW}$$",
  show: ["bb", "psu", "rs", "w_v_rs", "rl100", "w_rl_gnd", "am", "vm"],
  highlight: "vm",
  readings: { psu: "9.00 V", am: "45.0 mA", vm: "4.50 V" },
  schematic,
};
