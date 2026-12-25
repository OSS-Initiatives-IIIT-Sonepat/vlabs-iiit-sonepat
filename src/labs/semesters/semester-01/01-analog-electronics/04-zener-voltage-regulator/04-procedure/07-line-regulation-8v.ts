import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step07 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

export const step: SceneProcedureStep = {
  label: "Line regulation: set Vin = 8 V.",
  body: "Raise Vin to 8 V and note Vout. The Zener diode is now in breakdown and holds the output at about 5.10 V. The currents are:\n$$I_R = \\frac{8 - 5.1}{330} = 8.79\\text{ mA}$$\n$$I_L = \\frac{5.1}{1000} = 5.10\\text{ mA}$$\n$$I_Z = 8.79 - 5.10 = 3.69\\text{ mA}$$",
  show: [
    "bb",
    "psu",
    "rs",
    "w_vcc_rs",
    "dz",
    "w_rs_dz",
    "w_dz_gnd",
    "rl1",
    "w_rl1_gnd",
    "dmm",
  ],
  highlight: "dmm",
  schematic,
};
