import { type LabSection } from "@/labs/lab-content.types";
import { step09 as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/05-half-wave-rectifier";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  circuitDiagram,
  audioPath:
    "/semesters/semester-01/01-analog-electronics/half-wave-rectifier/02-theory.mp3",
  paragraphs: [
    "The mains gives AC, but nearly every electronic circuit needs DC. The first step from one to the other is a diode. It conducts in one direction only, so it lets one half of each AC cycle through to the load and blocks the other.",
    "**Positive half-cycle.** The anode of D1 is positive and the diode conducts. The load gets the input voltage, less the 0.7 V that the diode keeps for itself.",
    "**Negative half-cycle.** The diode is reverse biased and blocks. No current flows, and the load voltage is zero. The whole input voltage now stands across the diode, so it must be rated for at least $V_m$.",
    "**The average output.** A DC voltmeter shows the mean value over a whole cycle. Half of the cycle gives a half sine and the other half gives nothing:",
    "$$V_{dc} = \\frac{1}{2\\pi}\\int_0^{\\pi} V_m \\sin\\theta\\, d\\theta$$",
    "$$\\boxed{V_{dc} = \\frac{V_m}{\\pi} = 0.318\\,V_m}$$",
    "**Example.** For a peak of $V_m = 12$ V:",
    "$$V_{dc} = \\frac{12}{\\pi} = 3.82\\text{ V}$$",
    "The diode drop lowers the peak to about 11.3 V, which brings the mean down to about 3.6 V. The meter shows 3.5 V.",
    "**Adding a capacitor.** The output is still far from steady. A capacitor across the load charges to the peak while the diode conducts, and feeds the load alone while it does not. The gaps are filled, and the mean value climbs towards the peak.",
    "**Ripple** is what remains of the up and down. The ripple factor compares it with the DC value:",
    "$$r = \\frac{V_{r(rms)}}{V_{dc}}$$",
    "Without a capacitor $r = 1.21$: there is more ripple than DC. A larger capacitor or a larger load resistance slows the discharge and makes the ripple smaller.",
  ],
};
