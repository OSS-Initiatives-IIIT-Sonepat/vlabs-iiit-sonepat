import { type ExperimentDefinition } from "@/labs/experiments/types";
import { seriesRlcTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/16-series-rlc-resonance";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Push a swing at just the right rhythm and it goes high with little effort. A circuit with a coil and a capacitor also has such a rhythm, its **resonant frequency**. Radios use it to pick one station out of many.",
    "**Two opposite parts.** The reactance of the inductor grows with frequency, and that of the capacitor falls:",
    "$$X_L = 2\\pi f L, \\quad X_C = \\frac{1}{2\\pi f C}$$",
    "The voltage across L leads the current by 90°, and the voltage across C lags it by 90°. In a series circuit the two voltages point in opposite directions, so the reactances subtract.",
    "**Impedance.**",
    "$$|Z| = \\sqrt{R^2 + (X_L - X_C)^2}$$",
    "$$\\theta = \\tan^{-1}\\frac{X_L - X_C}{R}$$",
    "$$I = \\frac{V_{in}}{|Z|}$$",
    "Below resonance $X_C$ is larger: the circuit is capacitive and the current leads. Above resonance $X_L$ is larger: the circuit is inductive and the current lags.",
    "**Resonance.** At one frequency the two reactances are equal and cancel. Set them equal and solve for f:",
    "$$2\\pi f_0 L = \\frac{1}{2\\pi f_0 C}$$",
    "$$\\boxed{f_0 = \\frac{1}{2\\pi\\sqrt{LC}}}$$",
    "Only R is left. The impedance is smallest, the current $V_{in}/R$ is largest, and it is in phase with the input. The CRO across R shows this directly, because $V_R = IR$.",
    "**Bandwidth and quality factor.** On both sides of $f_0$ there is a frequency at which the current has fallen to 0.707 of its maximum, and the power to one half. The distance between them is the bandwidth:",
    "$$BW = f_2 - f_1 = \\frac{R}{2\\pi L}$$",
    "$$\\boxed{Q = \\frac{f_0}{BW} = \\frac{1}{R}\\sqrt{\\frac{L}{C}}}$$",
    "A high Q means a tall, narrow peak.",
    "**Voltage magnification.** At resonance the voltages across L and C are each Q times the input. They cancel each other, so nothing is gained for free, but each part must be able to stand its voltage:",
    "$$V_L = V_C = Q\\,V_{in}$$",
    "**Values here.** L = 10 mH, C = 0.1 µF, R = 100 Ω:",
    "$$f_0 = \\frac{1}{2\\pi\\sqrt{10^{-2} \\times 10^{-7}}} = 5033\\text{ Hz}$$",
    "$$Q = \\frac{1}{100}\\sqrt{\\frac{10^{-2}}{10^{-7}}} = 3.16$$",
    "$$BW = \\frac{5033}{3.16} = 1592\\text{ Hz}$$",
    "The half-power frequencies are 4.30 kHz and 5.89 kHz. With 2 V peak-to-peak at the input, the capacitor reaches about 6.3 V peak-to-peak.",
    "A real coil has some tens of ohms of wire resistance. This adds to R and makes the peak a little lower and wider.",
  ],
  circuitDiagram: seriesRlcTheoryDiagram,
};
