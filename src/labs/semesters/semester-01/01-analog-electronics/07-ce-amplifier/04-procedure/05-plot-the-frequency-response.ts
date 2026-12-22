import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Plot the frequency response.",
  body: "Keeping V_in constant at 10 mV pp, vary the frequency from 100 Hz to 100 kHz in decades (100 Hz, 200, 500, 1k, 2k, 5k, 10k, 20k, 50k, 100k Hz). Record V_out at each frequency and calculate gain A_v = V_out/V_in. Convert to dB: A_v(dB) = 20 log₁₀(A_v). Plot frequency (log scale) vs gain (dB). Identify the mid-band gain and the lower −3 dB frequency. The virtual transistor has no junction capacitance, so the gain stays flat at the top of the range; on real hardware it falls there and gives the upper −3 dB frequency.",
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
