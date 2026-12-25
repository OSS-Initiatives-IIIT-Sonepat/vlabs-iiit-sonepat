import { type TheorySection } from "@/labs/lab-content.types";
import { bjtBiasTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/10-bjt-bias";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A transistor can amplify only if the right steady current flows before any signal arrives. Setting this current is called **biasing**, and the values of $I_C$ and $V_{CE}$ it leads to are the **Q-point**. A good bias circuit gives the same Q-point with every transistor, although their β may differ by a factor of 2 to 4. This experiment compares two circuits.",
    "**Fixed bias.** One resistor $R_B$ from the supply to the base:",
    "$$I_B = \\frac{V_{CC} - V_{BE}}{R_B}, \\quad I_C = \\beta I_B$$",
    "β stands directly in the formula. A transistor with twice the β carries twice the current.",
    "**Example.** $V_{CC} = 12$ V, $R_B = 470$ kΩ, $\\beta = 200$, $R_C = 4.7$ kΩ:",
    "$$I_B = \\frac{12 - 0.7}{470\\text{ k}\\Omega} = 24\\ \\mu\\text{A}$$",
    "$$I_C = 200 \\times 24\\ \\mu\\text{A} = 4.8\\text{ mA}$$",
    "$$V_{CE} = 12 - 4.8 \\times 4.7 = -10.6\\text{ V}$$",
    "A negative $V_{CE}$ is impossible, so our assumption was wrong. The transistor is **saturated**, and $R_C$ sets the current:",
    "$$I_C = \\frac{12 - 0.2}{4.7\\text{ k}\\Omega} = 2.5\\text{ mA}$$",
    "**Voltage-divider bias.** Now $R_1$ and $R_2$ hold the base at a fixed voltage, and an emitter resistor $R_E$ turns it into a fixed current:",
    "$$V_B = V_{CC}\\,\\frac{R_2}{R_1 + R_2}$$",
    "$$\\boxed{I_C \\approx \\frac{V_B - V_{BE}}{R_E}}$$",
    "$$V_{CE} = V_{CC} - I_C(R_C + R_E)$$",
    "There is no β in these formulas.",
    "**Example.** $R_1 = 100$ kΩ, $R_2 = 10$ kΩ, $R_E = 1$ kΩ:",
    "$$V_B = 12 \\times \\frac{10}{110} = 1.09\\text{ V}$$",
    "$$I_C \\approx \\frac{1.09 - 0.7}{1\\text{ k}\\Omega} = 0.39\\text{ mA}$$",
    "$$V_{CE} = 12 - 0.39 \\times 5.7 = 9.8\\text{ V}$$",
    "**Why it is stable.** $R_E$ watches the current. If $I_C$ rises, for example because the transistor warms up, the voltage on $R_E$ rises, $V_{BE}$ becomes smaller, and the current falls back. This is negative feedback. It works well as long as the divider is stiff, that is $R_1 \\parallel R_2 \\ll \\beta R_E$.",
  ],
  circuitDiagram: bjtBiasTheoryDiagram,
};
