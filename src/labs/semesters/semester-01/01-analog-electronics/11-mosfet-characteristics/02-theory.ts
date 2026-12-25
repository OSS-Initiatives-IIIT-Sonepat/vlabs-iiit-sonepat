import { type LabSection } from "@/labs/lab-content.types";
import { mosfetCharacteristicsTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/11-mosfet-characteristics";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A MOSFET has three terminals: gate (G), drain (D) and source (S). The gate is separated from the silicon by a thin layer of oxide, so it draws no DC current. It controls the drain current by its **voltage** alone.",
    "**Turning it on.** With no gate voltage there is no path between drain and source. A positive $V_{GS}$ attracts electrons under the gate. Above the **threshold voltage** $V_{th}$ there are enough of them to form a conducting channel.",
    "**Drain characteristics: $I_D$ against $V_{DS}$** at a fixed $V_{GS}$. Each curve has two parts.",
    "**Ohmic region**, for $V_{DS} < V_{GS} - V_{th}$. The channel is complete and behaves like a resistor whose value the gate sets:",
    "$$I_D = K\\left[2(V_{GS} - V_{th})V_{DS} - V_{DS}^2\\right]$$",
    "**Saturation region**, for $V_{DS} \\ge V_{GS} - V_{th}$. The channel is pinched off at the drain end. More $V_{DS}$ brings hardly more current:",
    "$$\\boxed{I_D = K\\,(V_{GS} - V_{th})^2}$$",
    "**Transfer characteristic: $I_D$ against $V_{GS}$** at a fixed, large enough $V_{DS}$. It is zero up to $V_{th}$ and then rises as a parabola. If you plot $\\sqrt{I_D}$ instead, you get a straight line, and it meets the $V_{GS}$ axis at $V_{th}$.",
    "**Two numbers for the designer.** The transconductance tells how strongly the gate controls the current, the drain resistance how flat the curves are:",
    "$$g_m = \\frac{\\Delta I_D}{\\Delta V_{GS}}, \\quad r_d = \\frac{\\Delta V_{DS}}{\\Delta I_D}$$",
    "**How we measure $I_D$.** The voltmeter across the drain resistor of 100 Ω gives the current by Ohm's law:",
    "$$I_D = \\frac{V_{RD}}{100\\ \\Omega}$$",
    "For example, 4.50 V means $4.50/100 = 45$ mA. The resistor also takes this voltage away from the MOSFET, $V_{DS} = V_{DD} - V_{RD}$, so readjust $V_{DD}$ until the $V_{DS}$ meter shows the value you want.",
  ],
  circuitDiagram: mosfetCharacteristicsTheoryDiagram,
};
