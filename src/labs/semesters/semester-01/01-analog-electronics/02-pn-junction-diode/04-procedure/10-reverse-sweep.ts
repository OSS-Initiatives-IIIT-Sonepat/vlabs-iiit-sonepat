import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step10 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/02-pn-junction-diode";

export const step: SceneProcedureStep = {
  label: "Reverse bias sweep: 0 → 15 V.",
  body:
    "Power on. Increase $V_s$ from 0 to 15 V in **1 V steps**.\n" +
    "Observe: the reverse current $I_0$ stays far below the forward current. The meter shows about $1\\,\\mu\\text{A}$ at 10 V, and nearly all of that is the current of the 10 MΩ voltmeter; the diode itself passes only nanoamperes — this is the **reverse saturation region**.\n" +
    "Do **not** exceed the 1N4148 rated breakdown voltage ($V_{BR} \\approx 100\\,\\text{V}$). To see the flat diode current alone, subtract $V_D / 10\\,\\text{M}\\Omega$ from each reading.",
  show: [
    "bb",
    "psu",
    "am1",
    "r1",
    "d1_rev",
    "w_r_d1rev",
    "w_d1rev_gnd",
    "vm1_rev",
  ],
  highlight: "vm1_rev",
  schematic,
};
