import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step09 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

export const step: SceneProcedureStep = {
  label: "Line regulation: set Vin = 12 V.",
  body: "Raise Vin to 12 V. The output is still about 5.10 V, although the input has risen by 4 V since the 8 V reading.\n$$I_R = \\frac{12 - 5.1}{330} = 20.91\\text{ mA}$$\n$$I_Z = 20.91 - 5.10 = 15.81\\text{ mA}$$\nA real Zener diode shows a small rise here, because it has a small resistance of its own. Calculate the line regulation from your readings at 8 V and 12 V.",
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
