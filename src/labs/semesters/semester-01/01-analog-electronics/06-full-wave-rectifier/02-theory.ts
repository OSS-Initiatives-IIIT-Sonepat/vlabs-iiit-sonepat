import { type LabSection } from "@/labs/lab-content.types";
import { step08 as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/06-full-wave-rectifier";

export const theory: LabSection = {
  id: "theory",
  circuitDiagram,
  type: "text",
  title: "Theory",
  paragraphs: [
    "A half-wave rectifier throws away half of the input. A **bridge rectifier** uses both halves. Its four diodes work like a pair of points on a railway: whichever way the input current comes, they send it through the load in the same direction.",
    "**Positive half-cycle.** The input a1 is positive. The current takes this path through D1 and D4:",
    "$$a_1 \\to D_1 \\to R_L \\to D_4 \\to a_2$$",
    "**Negative half-cycle.** Now a2 is positive, and D2 and D3 take over. The load is still crossed from top to bottom:",
    "$$a_2 \\to D_2 \\to R_L \\to D_3 \\to a_1$$",
    "**The average output.** Two diodes are always in series with the load, so each pulse has a peak of $V_m - 1.4$ V. There are two pulses in each cycle, so the mean is twice that of a half-wave rectifier:",
    "$$\\boxed{V_{dc} \\approx \\frac{2\\,(V_m - 1.4\\text{ V})}{\\pi}}$$",
    "**Example.** The source gives 12 V rms:",
    "$$V_m = \\sqrt{2} \\times 12 = 16.97\\text{ V}$$",
    "$$V_{dc} \\approx \\frac{2\\,(16.97 - 1.4)}{\\pi} = 9.9\\text{ V}$$",
    "The meter shows about 9.5 V, since the diodes only start to conduct once the input has passed 1.4 V.",
    "**Ripple frequency.** Two pulses in each 50 Hz cycle make 100 pulses a second, twice as many as with a half-wave rectifier. The gaps to fill are only half as long, so the same capacitor smooths much better.",
    "**With a filter capacitor.** The capacitor charges almost to the peak, then feeds the load until the next pulse. For a small ripple:",
    "$$\\boxed{r \\approx \\frac{1}{4\\sqrt{3}\\, f R_L C}}$$",
    "Here $f$ is the frequency of the supply, 50 Hz. With $R_L = 1$ kΩ and $C = 100$ µF:",
    "$$r \\approx \\frac{1}{4\\sqrt{3} \\times 50 \\times 1000 \\times 10^{-4}} = 2.9\\%$$",
  ],
};
