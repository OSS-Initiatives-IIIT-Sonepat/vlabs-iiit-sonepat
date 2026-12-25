import { type TheorySection } from "@/labs/lab-content.types";
import { s2Mux4to1IcTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/08-mux-4to1-ic";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Four people want to use one telephone line, and a switch decides whose turn it is. A **multiplexer** (MUX) is this switch for digital signals: it has several data inputs, one output, and select lines that choose which input gets through.",
    "With $n$ select lines you can choose between $2^n$ inputs. A 4:1 multiplexer therefore needs two, $S_1$ and $S_0$. Together they form a binary number, and this is the index of the chosen input:",
    "$$\\begin{array}{cc|c} S_1 & S_0 & Y \\\\ \\hline 0 & 0 & I_0 \\\\ 0 & 1 & I_1 \\\\ 1 & 0 & I_2 \\\\ 1 & 1 & I_3 \\end{array}$$",
    "**From the table to the formula.** Each line becomes one product term. For any setting of the select lines, only one term can be different from 0:",
    "$$\\boxed{\\begin{aligned} Y =\\ & \\overline{S_1}\\,\\overline{S_0}\\,I_0 + \\overline{S_1}\\,S_0\\,I_1 \\\\ & + S_1\\,\\overline{S_0}\\,I_2 + S_1\\,S_0\\,I_3 \\end{aligned}}$$",
    "**Try it** with $S_1 = 1$ and $S_0 = 0$. Three terms contain a 0 and vanish:",
    "$$Y = 0 + 0 + 1 \\cdot 1 \\cdot I_2 + 0 = I_2$$",
    "**The chip.** From gates this would take 2 NOT gates, 4 three-input AND gates and a four-input OR gate. The 74HC153 contains two complete 4:1 multiplexers. We use the first one, with inputs 1C0 to 1C3 and output 1Y. Its enable input $\\overline{1G}$ is active LOW, so it is tied to ground.",
    "**Where it is used:** to send many signals over one line, to turn parallel data into serial data, and inside a CPU to choose which register feeds the arithmetic unit.",
  ],
  circuitDiagram: s2Mux4to1IcTheoryDiagram,
};
