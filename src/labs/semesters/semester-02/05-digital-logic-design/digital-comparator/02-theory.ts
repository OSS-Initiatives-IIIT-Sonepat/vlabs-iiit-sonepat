import { type TheorySection } from "@/labs/lab-content.types";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Sorting a list, checking a password, switching off a heater at the right temperature: again and again a circuit must *compare* two numbers. We start with the smallest case, two single bits A and B. There are three possible answers, and exactly one is always true.",
    "$$\\begin{array}{cc|ccc} A & B & A = B & A > B & A < B \\\\ \\hline 0 & 0 & 1 & 0 & 0 \\\\ 0 & 1 & 0 & 0 & 1 \\\\ 1 & 0 & 0 & 1 & 0 \\\\ 1 & 1 & 1 & 0 & 0 \\end{array}$$",
    "**Equal.** The output is 1 when both bits are the same. That is the XNOR gate:",
    "$$\\boxed{EQ = \\overline{A \\oplus B}}$$",
    "**Greater.** With single bits, A can be greater only if A = 1 and B = 0:",
    "$$\\boxed{GT = A \\cdot \\overline{B}}$$",
    "**Less** is the mirror image:",
    "$$\\boxed{LT = \\overline{A} \\cdot B}$$",
    "**The three belong together.** If two answers are no, the third must be yes, so one gate could be saved:",
    "$$EQ = \\overline{GT + LT}$$",
    "**Longer numbers** are compared from the highest bit down. The first pair that differs decides. The 74HC85 does this for four bits and can be chained for more.",
    "**The circuit.** The 74HC7266 holds the XNOR gate, the 74HC04 makes $\\overline{A}$ and $\\overline{B}$, and the 74HC08 holds the two AND gates. Yellow means equal, red means A > B, and green means A < B.",
  ],
};
