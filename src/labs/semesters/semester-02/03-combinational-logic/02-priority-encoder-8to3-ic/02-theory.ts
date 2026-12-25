import { type ExperimentDefinition } from "@/labs/experiments/types";
import { priorityEncoder8to3IcTheoryDiagram } from "@/labs/schematics/semester-02/03-combinational-logic/02-priority-encoder-8to3-ic";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "An encoder is the opposite of a decoder: it tells you the *number* of the input that is active. Eight inputs need three output bits.",
    "**The problem.** A simple encoder gives nonsense if two inputs are active together. A **priority encoder** solves this with a rule: the highest number wins, and all lower inputs are ignored. A processor uses the same rule when several devices ask for attention at once.",
    "**The chip.** In the 74HC148, input $I_7$ has the highest priority and $I_0$ the lowest. All inputs and outputs are **active LOW**. An input is active when it is 0, and the output is the *inverted* binary number.",
    "**Example.** $I_5$ and $I_2$ are both 0. The higher one wins:",
    "$$5 = 101_2 \\;\\Rightarrow\\; \\boxed{A_2A_1A_0 = \\overline{101} = 010}$$",
    "**Three more pins:**",
    "$\\overline{EI}$ (enable input) must be 0, or the chip does nothing and all outputs are 1.",
    '$\\overline{GS}$ (group select) goes to 0 when at least one input is active. You need it because 111 can mean "input 0" or "no input at all".',
    "$\\overline{EO}$ (enable output) goes to 0 when the chip is enabled but no input is active. Connect it to $\\overline{EI}$ of a second chip. That chip may then work only if the first has nothing to report, and together they encode 16 inputs.",
    "**Reading the LEDs.** Each LED goes from +5 V through 330 Ω into the output, so it lights for a 0. The outputs are inverted and the LEDs invert them again. The lights therefore show the true binary number: a lit LED is a 1.",
    "**Pins.** I4 to I7 are pins 1 to 4, $\\overline{EI}$ 5, A2 6, A1 7, GND 8, A0 9, I0 to I3 are pins 10 to 13, $\\overline{GS}$ 14, $\\overline{EO}$ 15, VCC 16.",
  ],
  circuitDiagram: priorityEncoder8to3IcTheoryDiagram,
};
