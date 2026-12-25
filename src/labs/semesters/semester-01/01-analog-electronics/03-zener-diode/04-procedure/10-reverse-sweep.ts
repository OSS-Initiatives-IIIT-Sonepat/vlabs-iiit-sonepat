import { type SceneProcedureStep } from "@/labs/experiments/types";
import { step10 as schematic } from "@/labs/schematics/semester-01/01-analog-electronics/03-zener-diode";

export const step: SceneProcedureStep = {
  label: "Reverse bias sweep: 0 → 10 V.",
  body:
    "Power on. Increase $V_s$ from 0 to 10 V. Use **0.5 V steps**; switch to **0.1 V steps** near $V_Z \\approx 5$ V.\n$|V_Z|$ stays near **5.1 V** while the current rises steeply. This is the **voltage regulation** for which the diode is made.\nFrom two readings in the breakdown region calculate:\n$$Z_Z = \\frac{\\Delta V_Z}{\\Delta I_Z}$$\nExpect some ohms. The smaller the current, the larger the value." +
    "Observe: $|V_Z|$ stays near **5.1 V** as current rises steeply — this is the **voltage-regulation** property.\n" +
    "Calculate $Z_Z = \\Delta V_Z / \\Delta I_Z$ in the breakdown region. For the 1N4733A at $I_Z = 20\\,\\text{mA}$, expect $Z_Z \\approx 7\\,\\Omega$.",
  show: [
    "bb",
    "psu",
    "dmm",
    "r1",
    "zener_rev",
    "w_r1_zrev",
    "w_zrev_gnd",
    "vm_rev",
  ],
  activeInputs: { Vcc: 1 },
  supplyVoltage: 8.0,
  readings: { psu: "8.00 V", dmm: "6.13 mA", vm_rev: "-5.12 V" },
  ledBrightness: { zener_rev: 0.4 },
  schematic,
};
