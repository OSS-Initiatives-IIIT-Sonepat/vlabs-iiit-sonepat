import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/03-FEE/parallel-rlc-resonance";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Put R, L and C side by side instead of in a row, and resonance turns upside down. All three now have the same voltage, and their *currents* add up to the line current.",
    "**Opposite currents.** The current of the inductor lags the voltage by 90°, that of the capacitor leads it by 90°. They flow in opposite directions at every moment and partly cancel. The line has to supply only the difference, and the current of R:",
    "$$I = V\\sqrt{\\frac{1}{R^2} + \\left(\\omega C - \\frac{1}{\\omega L}\\right)^2}$$",
    "**Resonance.** When $\\omega C = 1/\\omega L$, the bracket is zero. The frequency is the same as for the series circuit:",
    "$$\\boxed{f_0 = \\frac{1}{2\\pi\\sqrt{LC}}}$$",
    "The line current is now at its **minimum**, $I = V/R$, and in phase with the voltage. A series circuit has its maximum here.",
    "**Current magnification.** Although the line supplies little, a large current circulates between L and C. It is Q times the line current:",
    "$$I_C = I_L = Q\\,I$$",
    "$$\\boxed{Q = R\\sqrt{\\frac{C}{L}}}$$",
    "Here a *large* R gives a high Q, the opposite of the series circuit.",
    "**Bandwidth.** The half-power frequencies are where the line current has risen to $\\sqrt{2}$ times its minimum:",
    "$$BW = f_2 - f_1 = \\frac{1}{2\\pi RC} = \\frac{f_0}{Q}$$",
    "**Values here.** L = 10 mH, C = 0.1 µF, R = 1 kΩ, V = 2 V RMS:",
    "$$f_0 = \\frac{1}{2\\pi\\sqrt{10^{-2} \\times 10^{-7}}} = 5.03\\text{ kHz}$$",
    "$$Q = 1000\\sqrt{\\frac{10^{-7}}{10^{-2}}} = 3.16$$",
    "$$BW = \\frac{5.03}{3.16} = 1.59\\text{ kHz}$$",
    "$$I = \\frac{2}{1000} = 2.00\\text{ mA}$$",
    "$$I_C = 3.16 \\times 2.00 = 6.32\\text{ mA}$$",
    "**Changing the parts.** With R = 470 Ω, Q falls to 1.49 and the minimum rises to 4.26 mA, but $f_0$ stays. With C = 0.22 µF, $f_0$ moves to 3.39 kHz and Q rises to 4.69.",
  ],
  circuitDiagram,
};
