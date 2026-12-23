import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Apply signal and observe voltage gain.",
  body: "Connect the function generator to the input (C_1). Set f = 1 kHz, amplitude = 10 mV peak-to-peak sine wave. Connect the CRO across R_L (output, col 22) and note V_out; move the probe to the input (col 8) to note V_in. Observe that the output is an inverted (180° phase-shifted) amplified version of the input. Measure V_in and V_out (both peak-to-peak) and calculate A_v = V_out / V_in.",
  show: [
    "bb",
    "psu",
    "q1",
    "r1",
    "r2",
    "rc",
    "re",
    "ce",
    "c1",
    "c2",
    "rl",
    "w_vcc_r1",
    "w_vcc_rc",
    "w_r2_gnd",
    "w_re_gnd",
    "w_ce_gnd",
    "w_rl_gnd",
    "w_c1_base",
    "w_col_c2",
    "fg1",
    "cro",
  ],
};
