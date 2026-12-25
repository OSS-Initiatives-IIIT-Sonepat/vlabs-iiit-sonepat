import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step08 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

export const step: SceneProcedureStep = {
  label: "Line regulation: set Vin = 10 V.",
  body: "Raise Vin to 10 V. Vout stays at about 5.10 V.\n$$I_R = \\frac{10 - 5.1}{330} = 14.85\\text{ mA}$$\n$$I_Z = 14.85 - 5.10 = 9.75\\text{ mA}$$\nCompare with the step before: the input current grew by 6 mA, and all of it went through the Zener diode. The load current did not change.",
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
