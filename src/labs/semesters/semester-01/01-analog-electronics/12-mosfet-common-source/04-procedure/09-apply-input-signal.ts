import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Apply the AC input signal.",
  body: "Mount the input coupling capacitor $C_{in}$ ($1\\,\\mu\\text{F}$) at columns 21–22 with its + lead (column 21) towards the gate, which sits at $V_{GG}$, and connect column 21 to the gate with a blue wire. Connect the function generator output to column 22 and its ground to the ground rail. Set a $1\\,\\text{kHz}$ sine wave of $100\\,\\text{mV}$ peak-to-peak. The capacitor blocks the generator's DC level so the bias set by $V_{GG}$ is unchanged.",
  show: [
    "bb",
    "psu",
    "vgg",
    "m1",
    "w_src_gnd",
    "r_d",
    "am_d",
    "r_g",
    "vm_gs",
    "vm_ds",
    "fg1",
    "c_in",
    "w_cin_gate",
  ],
  highlight: "c_in",
};
