import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step09 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/18-center-tapped-full-wave";

export const step: SceneProcedureStep = {
  label: "Add the filter capacitor.",
  body: "Place $100\\,\\mu\\mathrm{F}$ in row e with its positive lead in column 16 and its negative lead in column 17, and return column 17 to ground. The DC voltage rises to about $15.6\\,\\mathrm{V}$ and the ripple falls to about $1.3\\,\\mathrm{V}$ peak-to-peak.",
  show: [
    "bb",
    "t1",
    "w_s1",
    "w_s2",
    "w_ct",
    "d1",
    "d2",
    "w_pos",
    "r_load",
    "w_rl_gnd",
    "c1",
    "w_c_gnd",
    "vm",
    "scope",
  ],
  highlight: "c1",
  schematic,
};
