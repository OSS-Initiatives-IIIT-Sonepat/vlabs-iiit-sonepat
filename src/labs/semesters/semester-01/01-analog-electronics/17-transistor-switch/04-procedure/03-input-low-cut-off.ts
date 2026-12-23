import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Input LOW: measure the cut-off state.",
  body: "Insert the 10 kΩ base resistor Rb in row a from column 12 to column 15, so that its right lead is on the base. Connect column 12 to the ground rail: the input is LOW (0 V). Connect one multimeter between the collector and ground (VCE) and another between the base and ground (VBE). No base current flows, so the transistor is in cut-off: VBE ≈ 0 V and the LED is off. VCE reads about 3.7 V, not 5 V: the 10 MΩ meter still draws a fraction of a microampere through the LED, and even that small current drops about 1.3 V across it. The transistor itself passes nothing.",
  show: [
    "bb",
    "q1",
    "w_e_gnd",
    "psu",
    "rc",
    "led",
    "w_vcc_rc",
    "w_rc_led",
    "rb_10k",
    "w_vin_low",
    "vm_ce",
    "vm_be",
  ],
  highlight: "vm_ce",
};
