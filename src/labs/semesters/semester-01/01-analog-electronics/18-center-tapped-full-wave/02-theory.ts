import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/18-center-tapped-full-wave";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "This rectifier also uses both halves of the AC wave, but with two diodes instead of four. The trick is in the transformer. Its secondary has a third wire, the **centre tap**, exactly in the middle. Seen from the tap, the two ends are always opposite: when one is positive, the other is negative.",
    "**First half-cycle.** S1 is positive with respect to the tap. D1 conducts and D2 blocks.",
    "**Second half-cycle.** S2 is positive. D2 conducts and D1 blocks. In both cases the current enters the load from the same side and returns to the tap.",
    "**The average output.** Only one diode is in the path at a time, so only one drop of 0.7 V is lost. $V_m$ is the peak of *one half* of the winding:",
    "$$\\boxed{V_{dc} = \\frac{2\\,(V_m - 0.7\\text{ V})}{\\pi}}$$",
    "**Example.** Each half gives 12 V rms, and the load is 1 kΩ:",
    "$$V_m = \\sqrt{2} \\times 12 = 16.97\\text{ V}$$",
    "$$V_{dc} = \\frac{2\\,(16.97 - 0.7)}{\\pi} = 10.36\\text{ V}$$",
    "$$I_{dc} = \\frac{10.36}{1000} = 10.36\\text{ mA}$$",
    "**The price.** The diode that blocks sees both halves of the winding in series. It must stand twice the peak, about 34 V here, while each diode of a bridge needs to stand only $V_m$:",
    "$$PIV = 2V_m$$",
    "**Adding a capacitor.** There are two pulses in each cycle, so the capacitor has to feed the load for at most $1/(2f) = 10$ ms. It loses the charge $I_{dc}/(2f)$ in that time:",
    "$$V_r \\approx \\frac{I_{dc}}{2fC}$$",
    "The load now draws 15.6 mA, and C is 100 µF:",
    "$$V_r \\approx \\frac{15.6\\text{ mA}}{2 \\times 50 \\times 100\\ \\mu\\text{F}} = 1.56\\text{ V}$$",
    "The real value is 1.3 V, because the next pulse arrives before the full 10 ms are over. The DC voltage rises to about 15.6 V.",
  ],
  circuitDiagram,
};
