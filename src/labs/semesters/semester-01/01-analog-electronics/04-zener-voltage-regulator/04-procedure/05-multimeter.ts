import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step05 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

export const step: SceneProcedureStep = {
  label: "Connect the multimeter across the output.",
  body: "Set the digital multimeter to the DC voltage range (20 V). Place the positive probe on the output node (column 12, joined to the free end of Rs) and the negative probe on the ground node (the ground rail). The meter is now connected across RL1 and the Zener diode, so it reads Vout. With the supply at 0 V it reads 0.00 V.",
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
