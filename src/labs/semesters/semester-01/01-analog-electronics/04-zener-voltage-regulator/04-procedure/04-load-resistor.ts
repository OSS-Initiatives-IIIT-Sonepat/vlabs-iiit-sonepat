import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step04 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

export const step: SceneProcedureStep = {
  label: "Connect the load resistor RL1.",
  body: "Mount the load resistor RL1 = 1 kΩ (columns 12 to 15, row b). Its left lead goes straight into column 12, the output node where Rs meets the Zener cathode, so it needs no extra wire. Join its right lead (column 15) to the ground rail with a black wire. RL1 is now in parallel with the Zener diode, so the output voltage Vout is the voltage across both.",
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
  ],
  highlight: "rl1",
  schematic,
};
