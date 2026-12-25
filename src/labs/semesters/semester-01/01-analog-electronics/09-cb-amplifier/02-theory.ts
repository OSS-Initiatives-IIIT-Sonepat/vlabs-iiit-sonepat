import { type TheorySection } from "@/labs/lab-content.types";
import { cbAmplifierTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/09-cb-amplifier";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "In the **common-base** amplifier the base is grounded. The signal goes into the emitter, and the output is taken from the collector. It gives a high voltage gain but no current gain at all. Its strengths are a very low input resistance and a very high output resistance. That suits antennas and cables of 50 Ω, and stages for very high frequencies.",
    "**Current gain α.** Nearly all of the emitter current arrives at the collector. Only the small base current, 1 to 2% of it, is lost on the way:",
    "$$\\boxed{\\alpha = \\frac{I_C}{I_E} = \\frac{\\beta}{1 + \\beta}}$$",
    "For $\\beta = 200$ this is $200/201 = 0.995$.",
    "**Input side.** The emitter-base junction is a forward-biased diode. Its resistance for small signals is only:",
    "$$r_e = \\frac{V_T}{I_E} = \\frac{26\\text{ mV}}{1\\text{ mA}} = 26\\ \\Omega$$",
    "**Output side.** As soon as the collector junction is reverse biased, $I_C = \\alpha I_E$, and the collector voltage hardly matters. The output curves are even flatter than in the common-emitter connection, and the output resistance is above 1 MΩ.",
    "**Voltage gain.** The same current flows through the small $r_e$ at the input and the large $R_C$ at the output. The gain is the ratio of the two:",
    "$$\\boxed{A_v = \\frac{R_C}{r_e} = g_m R_C}$$",
    "$$A_v = \\frac{4700}{26} \\approx 180$$",
    "There is no minus sign. When the emitter goes up, the transistor conducts less, less voltage is lost on $R_C$, and the collector goes up too. Output and input are **in phase**.",
    "**Mind the source.** The generator has 50 Ω of its own. Together with the 26 Ω of the input it forms a voltage divider, and only a third of the signal arrives. The gain you measure is therefore about 60, not 180.",
  ],
  circuitDiagram: cbAmplifierTheoryDiagram,
};
