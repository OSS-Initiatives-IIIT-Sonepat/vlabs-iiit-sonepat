import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/19-ce-transistor-characteristics";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A transistor is a current amplifier with three legs. In the **common-emitter** connection the emitter belongs to both sides: the small base current $I_B$ goes in, and the large collector current $I_C$ is what we get. Two families of curves describe it completely.",
    "**Input characteristic: $I_B$ against $V_{BE}$.** The base-emitter junction is a diode, and the curve looks like one. Almost nothing flows below 0.6 V, then the current rises steeply. The slope gives the input resistance:",
    "$$r_i = \\frac{\\Delta V_{BE}}{\\Delta I_B} \\quad (V_{CE}\\text{ constant})$$",
    "**Output characteristic: $I_C$ against $V_{CE}$.** For each base current there is one curve. It rises quickly and then becomes almost flat. In the flat part, the **active region**, the collector current depends only on the base current:",
    "$$\\boxed{I_C = \\beta\\, I_B}$$",
    "**Early effect.** The curves are not perfectly flat. A higher $V_{CE}$ widens the depletion layer of the collector and makes the base a little thinner, so slightly more current gets through. This small slope gives the output resistance:",
    "$$r_o = \\frac{\\Delta V_{CE}}{\\Delta I_C} \\quad (I_B\\text{ constant})$$",
    "**Working it out for the BC547.** At $V_{CE} = 5$ V and $I_B = 40\\ \\mu$A the meter shows $I_C = 4.10$ mA:",
    "$$\\beta = \\frac{4.10\\text{ mA}}{40\\ \\mu\\text{A}} = 102.5$$",
    "From $I_B = 20$ to $40\\ \\mu$A, $V_{BE}$ grows by 0.02 V:",
    "$$r_i = \\frac{0.02\\text{ V}}{20\\ \\mu\\text{A}} = 1.0\\text{ k}\\Omega$$",
    "From $V_{CE} = 2$ to 5 V, $I_C$ grows by 0.06 mA:",
    "$$r_o = \\frac{3\\text{ V}}{0.06\\text{ mA}} = 50\\text{ k}\\Omega$$",
    "A low input resistance and a high output resistance are what we expect from a transistor in this connection.",
  ],
  circuitDiagram,
};
