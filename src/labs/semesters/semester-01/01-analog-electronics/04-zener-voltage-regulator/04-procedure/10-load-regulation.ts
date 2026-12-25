import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step10 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

export const step: SceneProcedureStep = {
  label: "Load regulation: connect a second load in parallel.",
  body: "Set Vin back to 10 V. Mount the second 1 kΩ resistor RL2 in the same two columns as RL1 (columns 12 to 15, row d). Sharing both columns puts it in parallel with RL1 without any extra wire.\nThe load is now 500 Ω and draws twice the current. $I_R$ stays at 14.85 mA, so the Zener diode has to give way:\n$$I_L = \\frac{5.1}{500} = 10.2\\text{ mA}$$\n$$I_Z = 14.85 - 10.2 = 4.65\\text{ mA}$$\nVout stays at about 5.10 V. Compare it with the 10 V reading at 1 kΩ to calculate the load regulation.",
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
    "rl2",
  ],
  highlight: "rl2",
  schematic,
};
