import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step05 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/19-ce-transistor-characteristics";

export const step: SceneProcedureStep = {
  label: "Read VBE and IB.",
  body: "Put the microammeter between column 34 and column 31, and the voltmeter across base and emitter. Set $V_{BB} = 4.69\\,\\mathrm{V}$. Then $I_B$ is about $41\\,\\mu\\mathrm{A}$ and $V_{BE}$ about $0.61\\,\\mathrm{V}$. The collector is still open; once it is supplied, the same base current needs $V_{BE} = 0.69\\,\\mathrm{V}$.",
  show: ["bb", "q1", "w_e_gnd", "rb", "w_b_rb", "psu_b", "am_ib", "vm_be"],
  highlight: "vm_be",
  schematic,
};
