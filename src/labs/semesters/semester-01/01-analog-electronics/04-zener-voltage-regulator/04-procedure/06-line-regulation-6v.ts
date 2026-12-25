import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step06 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

export const step: SceneProcedureStep = {
  label: "Line regulation: set Vin = 6 V.",
  body: "Switch on the supply and slowly raise Vin to 6 V. Note Vout.\nThis is below the 6.78 V the circuit needs, so the Zener diode does not conduct. The two resistors are a plain voltage divider:\n$$V_{out} = 6 \\times \\frac{1000}{1330} = 4.51\\text{ V}$$\nThe output still follows the input: there is no regulation yet.",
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
