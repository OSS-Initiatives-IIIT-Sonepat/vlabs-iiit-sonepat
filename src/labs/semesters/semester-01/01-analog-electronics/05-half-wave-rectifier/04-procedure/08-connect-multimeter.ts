import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step08 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/05-half-wave-rectifier";

export const step: SceneProcedureStep = {
  label: "Connect the multimeter across R_L",
  body: "Probe the multimeter across $R_L$ (DC volts range). For $V_m = 12$ V and no filter yet:\n$$V_{dc} = \\frac{V_m}{\\pi} = \\frac{12}{\\pi} = 3.82\\text{ V}$$\nExpect a slightly lower reading, about 3.5 V, because the diode keeps 0.7 V of every pulse.",
  show: ["bb", "ac_src", "d1", "w_src_d1", "r1", "w_d1_r1", "w_r1_gnd", "dmm"],
  highlight: "dmm",
  schematic,
};
