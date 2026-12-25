import { type TheorySection } from "@/labs/lab-content.types";
import { halfSubtractorTheoryDiagram } from "@/labs/schematics/semester-01/02-computer-application/half-subtractor";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "The smallest subtraction has one bit on each side: A − B. There are four cases:",
    "$$0 - 0 = 0, \\quad 1 - 0 = 1, \\quad 1 - 1 = 0$$",
    "$$0 - 1 = \\text{?}$$",
    "The last one does not work with a single digit. As in decimal arithmetic we borrow from the next column. A borrowed 1 is worth 2 here:",
    "$$2 + 0 - 1 = 1, \\text{ borrow } 1$$",
    "A **half subtractor** therefore has two outputs, the Difference D and the Borrow $B_{out}$:",
    "$$\\begin{array}{cc|cc} A & B & D & B_{out} \\\\ \\hline 0 & 0 & 0 & 0 \\\\ 0 & 1 & 1 & 1 \\\\ 1 & 0 & 1 & 0 \\\\ 1 & 1 & 0 & 0 \\end{array}$$",
    "**Difference.** It is 1 if the bits are different. This is an XOR gate:",
    "$$\\boxed{D = A \\oplus B}$$",
    "**Borrow.** It is 1 in one case only, A = 0 and B = 1. Invert A, then use an AND gate:",
    "$$\\boxed{B_{out} = \\overline{A} \\cdot B}$$",
    "**Compare it with the half adder.** The first output is the same. The carry of the adder is $A \\cdot B$, where A and B may be exchanged. For the borrow they may not: 0 − 1 is not the same as 1 − 0. That is what the NOT gate is for.",
    '**Why "half"?** It has no input for a borrow from the column before. For longer numbers you need a full subtractor.',
    "Gates used: one XOR (74HC86), one NOT (74HC04) and one AND (74HC08).",
  ],
  circuitDiagram: halfSubtractorTheoryDiagram,
};
