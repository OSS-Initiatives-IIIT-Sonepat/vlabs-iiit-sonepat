import { type LabSection } from "@/labs/lab-content.types";
import { step06 as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/02-pn-junction-diode";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  circuitDiagram,
  paragraphs: [
    "A diode lets current pass in one direction and blocks it in the other. It is a piece of silicon with two sides: the P side (anode) has free holes, the N side (cathode) has free electrons. Where they meet, holes and electrons cancel each other and leave a thin layer without free carriers, the **depletion region**. This layer is a barrier of about 0.7 V.",
    "**Forward bias.** Connect the anode to + and the cathode to −. The applied voltage works against the barrier and makes the depletion region thinner. Up to about 0.5 V almost nothing flows. Above it the current grows very fast. The voltage at which this happens is called the **knee** or cut-in voltage, about 0.6 to 0.7 V for silicon.",
    "**Reverse bias.** Swap the connections, and the depletion region becomes wider. Only a tiny **reverse saturation current** $I_0$ flows, some nanoamperes, and it hardly changes with the voltage, until the diode breaks down.",
    "Both parts of the curve follow from one formula, the diode equation:",
    "$$\\boxed{I_D = I_0\\left(e^{V_D/(nV_T)} - 1\\right)}$$",
    "Here $V_T = 26$ mV at room temperature and $n$ is between 1 and 2. For a positive $V_D$ the exponential takes over. For a negative $V_D$ it vanishes and only $-I_0$ is left.",
    "**How the current is set.** The diode has no resistance that would limit the current, so a resistor in series must do it. The supply voltage is shared between the two:",
    "$$V_s = I_D R + V_D$$",
    "$$I_D = \\frac{V_s - V_D}{R}$$",
    "For $V_s = 2$ V, $V_D = 0.7$ V and $R = 1$ kΩ:",
    "$$I_D = \\frac{2 - 0.7}{1000} = 1.3\\text{ mA}$$",
    "**What to plot.** Put $V_D$ on the X axis and $I_D$ on the Y axis. Forward readings go into the first quadrant and reverse readings into the third, with a much smaller current scale.",
  ],
};
