import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step08 as schematic } from "@/labs/schematics/semester-01/03-FEE/norton-theorem";

export const step: SceneProcedureStep = {
  label: "Check IN = Voc / RN.",
  body: "Remove the short and set the supply back to 9.00 V. The voltmeter again reads 6.19 V. Divide by the resistance you measured:\n$$I_N = \\frac{V_{oc}}{R_N} = \\frac{6.19}{688} = 9.00\\text{ mA}$$\nThis is the current the ammeter read on the short.",
  show: ["bb", "psu", "r1", "w_v_r1", "r2", "w_r1_r2", "w_r2_gnd", "vm"],
  highlight: "vm",
  readings: { psu: "9.00 V", vm: "6.19 V" },
  schematic,
};
