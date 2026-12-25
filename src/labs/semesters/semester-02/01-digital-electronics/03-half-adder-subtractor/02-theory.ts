import { type LabSection } from "@/labs/lab-content.types";
import { s2HalfAdderSubtractorTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/03-half-adder-subtractor";

export const theory: LabSection = {
  id: "theory",
  title: "Theory",
  type: "text",
  paragraphs: [
    "How does a computer add? It starts with the smallest possible sum, two single bits. There are only four cases:",
    "$$0 + 0 = 0, \\quad 0 + 1 = 1$$",
    "$$1 + 0 = 1, \\quad 1 + 1 = 10_2$$",
    "The last one needs a second digit: 0 is written down and 1 is carried, just as with 5 + 5 in decimal.",
    "**Half adder.** It has two outputs. The Sum is 1 if the bits are different, which is what an XOR gate does. The Carry is 1 only if both are 1, which is an AND gate:",
    "$$\\boxed{S = A \\oplus B, \\quad C = A \\cdot B}$$",
    "**Half subtractor.** It calculates A − B. The Difference is 1 if the bits are different, again an XOR. Only 0 − 1 cannot be done without help, so a 1 must be borrowed from the next column:",
    "$$\\boxed{D = A \\oplus B, \\quad B_{out} = \\overline{A} \\cdot B}$$",
    "**What the two share.** Sum and Difference are the same expression. One XOR gate serves both, and one LED shows the result. Only the second output differs: the subtractor inverts A before the AND gate.",
    "$$\\begin{array}{cc|ccc} A & B & S, D & C & B_{out} \\\\ \\hline 0 & 0 & 0 & 0 & 0 \\\\ 0 & 1 & 1 & 0 & 1 \\\\ 1 & 0 & 1 & 0 & 0 \\\\ 1 & 1 & 0 & 1 & 0 \\end{array}$$",
    '**Why "half"?** There is no input for a carry or borrow from the previous column. It can handle only the lowest digit. All other digits need a *full* adder or subtractor.',
    "Gates used: one XOR (74HC86), two AND (74HC08) and one NOT (74HC04).",
  ],
  audioPath:
    "/semesters/semester-02/01-digital-electronics/half-adder-subtractor/02_theory_english.mp3",
  circuitDiagram: s2HalfAdderSubtractorTheoryDiagram,
};
