import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Measure with the multimeter.",
  body: "Set the multimeter to the DC voltage range (20 V). Connect the red probe to the input side of R1 and the black probe to its output side, so that the meter is in parallel with R1.\nThe meter shows the part of the 5 V that the LED leaves over. Ohm's law turns it into the current of the whole loop:\n$$I = \\frac{V_{R1}}{330\\ \\Omega}$$",
  show: [
    "bb",
    "psu",
    "r1",
    "r2",
    "c1",
    "led1",
    "d1",
    "q1",
    "w_vcc",
    "w_r_led",
    "w_gnd1",
    "dmm",
  ],
  highlight: "dmm",
};
