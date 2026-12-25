import { type TheorySection } from "@/labs/lab-content.types";
import { cbTransistorCharacteristicsTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/08-cb-transistor-characteristics";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Here the **base** is common to the input and the output. The emitter current $I_E$ goes in and the collector current $I_C$ comes out. As always for amplifying, the emitter junction is forward biased and the collector junction is reverse biased. For an NPN transistor this means: the emitter is negative and the collector positive, both measured against the base.",
    "**Input characteristic: $I_E$ against $V_{EB}$.** It is the curve of a forward diode: nothing below 0.5 V, then a steep rise. A larger $V_{CB}$ moves it slightly to the left, because the base becomes thinner (Early effect). The input resistance is very low, some ohms to tens of ohms:",
    "$$r_i = \\frac{\\Delta V_{EB}}{\\Delta I_E} \\quad (V_{CB}\\text{ constant})$$",
    "**Output characteristic: $I_C$ against $V_{CB}$.** For each emitter current there is one almost flat line. Nearly every electron that leaves the emitter reaches the collector, however strongly the collector pulls:",
    "$$I_C = \\alpha I_E + I_{CBO}$$",
    "$I_{CBO}$ is a tiny leakage current, all that is left when $I_E = 0$. Because the lines are so flat, the output resistance is very high, hundreds of kΩ and more:",
    "$$r_o = \\frac{\\Delta V_{CB}}{\\Delta I_C} \\quad (I_E\\text{ constant})$$",
    "**Current gain.** It is always a little below 1, usually 0.95 to 0.99, and is tied to the common-emitter gain:",
    "$$\\boxed{\\alpha = \\frac{I_C}{I_E} = \\frac{\\beta}{1 + \\beta}}$$",
    "**Example.** A transistor with $\\beta = 100$ has",
    "$$\\alpha = \\frac{100}{101} = 0.990$$",
    "and one with $\\beta = 200$ has $\\alpha = 0.995$. A large difference in β is only a small one in α.",
    "This experiment has one collector supply, so $V_{CB}$ goes from 0 V upwards and covers the active region.",
  ],
  circuitDiagram: cbTransistorCharacteristicsTheoryDiagram,
};
