import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Input HIGH: measure the saturation state.",
  body: "Move the input wire from the ground rail to the +5 V rail: the input is now HIGH. The base-emitter junction conducts with $V_{BE} \\approx 0.72$ V:\n$$I_B = \\frac{5 - 0.72}{10\\text{ k}\\Omega} = 0.43\\text{ mA}$$\nOnly 45 µA are needed for the 9.1 mA of the LED, so the transistor saturates. $V_{CE}$ falls to about 0.1 V and the LED is fully on. Record $V_{BE}$ and $V_{CE}$.",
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
    "w_vin_high",
    "vm_ce",
    "vm_be",
  ],
  highlight: "led",
};
