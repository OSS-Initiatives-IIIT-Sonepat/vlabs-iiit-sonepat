import { type ExperimentDefinition } from "@/labs/experiments/types";
import { rcTransientTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/15-rc-transient";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Put a voltage on a capacitor through a resistor, and the capacitor does not follow at once. It fills up gradually, like a bucket under a tap. This experiment measures how long that takes.",
    "**Why it slows down.** The resistor carries whatever voltage the capacitor does not yet have:",
    "$$i = \\frac{V - v_C}{R}$$",
    "At the start the capacitor is empty and the current is largest, $V/R$. As $v_C$ rises, less voltage is left for the resistor, the current falls, and the filling becomes slower and slower.",
    "**Charging.** With $i = C\\,dv_C/dt$ this becomes a differential equation, and its solution is:",
    "$$\\boxed{v_C(t) = V\\left(1 - e^{-t/\\tau}\\right)}$$",
    "**Time constant.** The speed depends on R and C only. A larger R lets less current through, and a larger C needs more charge:",
    "$$\\boxed{\\tau = RC}$$",
    "**Discharging.** When the input returns to 0 V, the capacitor empties through the same resistor:",
    "$$v_C(t) = V e^{-t/\\tau}$$",
    "**What happens after one τ.** Put $t = \\tau$ into the first formula:",
    "$$v_C = V(1 - e^{-1}) = 0.632\\,V$$",
    "So one τ is the time to reach **63.2%**. It is 86.5% after 2τ, 95% after 3τ and 99.3% after 5τ. In practice we call the capacitor full after 5τ. When it discharges, 36.8% is left after one τ.",
    "**Values here.** R = 10 kΩ and C = 0.1 µF:",
    "$$\\tau = 10^4 \\times 10^{-7} = 1\\text{ ms}$$",
    "$$0.632 \\times 5\\text{ V} = 3.16\\text{ V}$$",
    "On the screen, find where the rising curve crosses 3.16 V. The time from the edge to this point is τ. On the falling curve, look for 1.84 V.",
    "**Why a square wave?** It switches the voltage on and off again and again, so the curve stands still on the screen. At 100 Hz each half lasts 5 ms = 5τ, just long enough to charge fully. If the halves are much shorter than τ, the capacitor never gets far, and the output is a small triangle.",
  ],
  circuitDiagram: rcTransientTheoryDiagram,
};
