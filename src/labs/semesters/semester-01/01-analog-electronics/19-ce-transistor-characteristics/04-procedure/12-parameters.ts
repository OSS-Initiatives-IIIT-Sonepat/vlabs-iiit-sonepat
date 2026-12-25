import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step12 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/19-ce-transistor-characteristics";

export const step: SceneProcedureStep = {
  label: "Find ri, ro and beta.",
  body: "Restore $V_{CE} = 5.00$ V and $I_B = 40\\ \\mu$A, where $I_C = 4.10$ mA. Now put the readings together:\n$$\\beta = \\frac{4.10\\text{ mA}}{40\\ \\mu\\text{A}} = 102.5$$\n$$r_i = \\frac{0.02\\text{ V}}{20\\ \\mu\\text{A}} = 1.0\\text{ k}\\Omega$$\n$$r_o = \\frac{3\\text{ V}}{0.06\\text{ mA}} = 50\\text{ k}\\Omega$$",
  show: [
    "bb",
    "q1",
    "w_e_gnd",
    "rb",
    "w_b_rb",
    "psu_b",
    "am_ib",
    "vm_be",
    "psu_c",
    "am_ic",
    "vm_ce",
  ],
  highlight: "q1",
  schematic,
};
