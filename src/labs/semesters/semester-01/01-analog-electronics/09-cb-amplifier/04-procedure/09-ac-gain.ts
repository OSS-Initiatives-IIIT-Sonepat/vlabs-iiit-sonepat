import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Apply the AC signal and measure the voltage gain.",
  body: "Connect the function generator output to col 39 and its ground to the GND rail. Set 1 kHz, 20 mV peak-to-peak. Connect the CRO (AC coupling) to the collector (col 29). The output is much larger than the input and **in phase** with it.\nThe transistor itself gives this gain:\n$$A_v = \\frac{I_C}{V_T} R_C = \\frac{0.99}{26} \\times 4700 \\approx 180$$\nYou measure only about 60. The generator has 50 Ω inside, the emitter only 26 Ω, and so just a third of the signal reaches the transistor:\n$$180 \\times \\frac{26}{50 + 26} \\approx 61$$",
  show: [
    "bb",
    "psu",
    "psu_ee",
    "q1",
    "w_base_gnd",
    "r_e",
    "am_e",
    "r_c",
    "am_c",
    "vm_eb",
    "vm_cb",
    "c_in",
    "w_cin_e",
    "fg1",
    "cro",
  ],
};
