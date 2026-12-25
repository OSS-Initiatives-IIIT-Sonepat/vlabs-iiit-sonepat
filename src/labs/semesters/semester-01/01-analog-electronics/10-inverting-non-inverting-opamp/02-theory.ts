import { type ExperimentDefinition } from "@/labs/experiments/types";
import { opampInvertingNonInvertingTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/10-inverting-non-inverting-opamp";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "An **op-amp** amplifies the difference between its two inputs, and it does so enormously:",
    "$$V_o = A\\,(V_+ - V_-), \\quad A \\approx 200\\,000$$",
    "Used like this it is useless: a fraction of a millivolt would drive the output to its limit. The trick is **negative feedback**. Part of the output is led back to the inverting input, and two resistors then decide the gain.",
    "**Two golden rules.** With negative feedback, an ideal op-amp obeys:",
    "**1.** No current flows into the inputs.",
    "**2.** The output moves until both inputs have the same voltage, $V_+ = V_-$. This is called the *virtual short*.",
    "Everything below follows from these two rules.",
    "**Inverting amplifier.** The + input is grounded. By rule 2 the − input is then at 0 V as well; it is a *virtual ground*. The whole input voltage stands across $R_{in}$:",
    "$$I = \\frac{V_{in}}{R_{in}}$$",
    "By rule 1 this current cannot enter the op-amp, so it goes on through $R_f$ and pulls the output down:",
    "$$V_o = 0 - I R_f$$",
    "$$\\boxed{A_v = \\frac{V_o}{V_{in}} = -\\frac{R_f}{R_{in}}}$$",
    "The minus sign means that the output is upside down, a shift of 180°.",
    "**Non-inverting amplifier.** The signal goes straight to the + input. $R_f$ and $R_1$ divide the output and feed a part of it to the − input. By rule 2 this part equals the input:",
    "$$V_{in} = V_o\\,\\frac{R_1}{R_1 + R_f}$$",
    "$$\\boxed{A_v = \\frac{V_o}{V_{in}} = 1 + \\frac{R_f}{R_1}}$$",
    "The output is in phase with the input, and the gain is never below 1. The source is hardly loaded, because the input draws no current.",
    "**Gains in this experiment.** $R_{in} = R_1 = 10$ kΩ.",
    "$$R_f = 100\\text{ k}\\Omega:\\ -10 \\text{ and } 11$$",
    "$$R_f = 47\\text{ k}\\Omega:\\ -4.7 \\text{ and } 5.7$$",
    "$$R_f = 22\\text{ k}\\Omega:\\ -2.2 \\text{ and } 3.2$$",
    "**The LM741.** Pin 2 is the − input, pin 3 the + input and pin 6 the output. Pin 7 gets +12 V and pin 4 gets −12 V. Pins 1, 5 and 8 stay open.",
    "**Limits of a real op-amp.** The output cannot go beyond the supply; the LM741 stops a volt or two before it. That is why the input is only 1 V peak-to-peak. It also becomes slower at high gain. Its gain-bandwidth product is 1 MHz, so at a gain of 10 or 11 it works up to about 100 kHz, far above our 1 kHz.",
  ],
  circuitDiagram: opampInvertingNonInvertingTheoryDiagram,
};
