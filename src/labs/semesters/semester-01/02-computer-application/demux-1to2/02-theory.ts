import { type TheorySection } from "@/labs/lab-content.types";
import { demux1to2TheoryDiagram } from "@/labs/schematics/semester-01/02-computer-application/demux-1to2";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **demultiplexer** (DEMUX) is a multiplexer in reverse. One signal comes in, and a select input decides which way it leaves. The 1:2 type has the data input I, the select input S and two outputs.",
    "$$\\begin{array}{cc|cc} S & I & Y_0 & Y_1 \\\\ \\hline 0 & 0 & 0 & 0 \\\\ 0 & 1 & 1 & 0 \\\\ 1 & 0 & 0 & 0 \\\\ 1 & 1 & 0 & 1 \\end{array}$$",
    "For S = 0, $Y_0$ follows the input. For S = 1, $Y_1$ does. The output that is not selected stays 0.",
    "**As formulas:**",
    "$$\\boxed{Y_0 = I \\cdot \\overline{S}, \\quad Y_1 = I \\cdot S}$$",
    "**From the formula to the circuit.** The two AND gates work like doors, and the NOT gate makes sure that only one is open. No OR gate is needed, because the two outputs are never joined.",
    "Gates used: one NOT (74HC04) and two AND (74HC08).",
    "**Larger ones.** Three of these make a 1:4 demultiplexer. The first chooses a pair, and the other two choose within the pair, like the branches of a tree.",
    "**Where it is used:** together with a multiplexer, several signals can share one line. The multiplexer sends them one after the other, and the demultiplexer at the far end sorts them out again. If I is always 1, the same circuit is an address decoder.",
  ],
  circuitDiagram: demux1to2TheoryDiagram,
};
