import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Apply the AC signal and measure the voltage gain.",
  body: "Connect the function generator output to col 39 and its ground to the GND rail. Set 1 kHz, 20 mV peak-to-peak. Connect the CRO (AC coupling) to the collector (col 29). The output is **in phase** with the input and much larger: $A_v = V_{out}/V_{in} \\approx g_m R_C = (I_C/V_T) R_C \\approx (0.99\\text{ mA}/26\\text{ mV}) \\times 4.7\\text{ k}\\Omega \\approx 180$ . The measured gain is only about 60, because the 50 Ω generator drives an input resistance of just $r_e \\approx 26\\,\\Omega$ and two thirds of its signal is lost before the emitter.",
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
