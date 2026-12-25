import { type ExperimentDefinition } from "@/labs/experiments/types";
import { rcFiltersTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/14-rc-filters";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **filter** passes some frequencies and weakens others. The simplest one needs just a resistor and a capacitor. It works because the capacitor's opposition to current, its reactance, depends on the frequency:",
    "$$X_C = \\frac{1}{2\\pi f C}$$",
    "At low frequencies $X_C$ is huge and the capacitor is almost an open circuit. At high frequencies it is almost a short circuit. Together with R it makes a voltage divider that changes with frequency.",
    "**Low-pass filter: output across C.** Low frequencies: C is nearly open, and the whole input appears at the output. High frequencies: C shorts the output to ground. The output lags behind the input:",
    "$$\\boxed{\\left|\\frac{V_o}{V_{in}}\\right| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}}}$$",
    "$$\\varphi = -\\tan^{-1}(f/f_c)$$",
    "**High-pass filter: output across R.** The two parts change places, and so does the behaviour: C blocks the low frequencies and passes the high ones. The output leads the input:",
    "$$\\left|\\frac{V_o}{V_{in}}\\right| = \\frac{f/f_c}{\\sqrt{1 + (f/f_c)^2}}$$",
    "$$\\varphi = 90° - \\tan^{-1}(f/f_c)$$",
    "**Cut-off frequency.** The border lies where $X_C$ equals R. Set the two equal and solve for f:",
    "$$\\frac{1}{2\\pi f_c C} = R \\;\\Rightarrow\\; \\boxed{f_c = \\frac{1}{2\\pi RC}}$$",
    "At this frequency the output is $1/\\sqrt{2} = 0.707$ of the input, half of the power, and the phase shift is 45°.",
    "**For this experiment,** R = 1 kΩ and C = 0.1 µF:",
    "$$f_c = \\frac{1}{2\\pi \\times 1000 \\times 0.1 \\times 10^{-6}} = 1591\\text{ Hz}$$",
    "**Decibels.** Gains are plotted on a logarithmic scale, because the ear and most circuits work that way:",
    "$$G = 20\\log_{10}\\left(\\frac{V_o}{V_{in}}\\right)\\text{ dB}$$",
    "At the cut-off this gives $20\\log_{10}(0.707) = -3$ dB. Far beyond it, ten times the frequency means a tenth of the output, a slope of −20 dB per decade.",
    "**Example at 1 kHz,** low-pass, 2 V input:",
    "$$\\frac{V_o}{V_{in}} = \\frac{1}{\\sqrt{1 + (1000/1591)^2}} = 0.847$$",
    "$$V_o = 0.847 \\times 2 = 1.69\\text{ V}$$",
  ],
  circuitDiagram: rcFiltersTheoryDiagram,
};
