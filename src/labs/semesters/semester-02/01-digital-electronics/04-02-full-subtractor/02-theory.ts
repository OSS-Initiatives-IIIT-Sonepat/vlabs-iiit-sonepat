import { type LabSection } from "@/labs/lab-content.types";
import { s2FullSubtractorTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/04-02-full-subtractor";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "To subtract long numbers by hand you go from right to left. If a digit is too small, you borrow from the next column, and that column then has one less. A **full subtractor** does this for one binary column. It calculates",
    "$$A - B - B_{in}$$",
    "where $B_{in}$ is the borrow taken by the column to the right.",
    "**Difference.** It is 1 if an odd number of inputs are 1, exactly like the sum of a full adder:",
    "$$\\boxed{D = A \\oplus B \\oplus B_{in}}$$",
    "**Borrow.** A borrow is needed if A = 0 and B = 1, or if A and B are equal and a borrow already comes in:",
    "$$\\boxed{B_{out} = \\overline{A}B + B_{in}\\,\\overline{(A \\oplus B)}}$$",
    "**A circuit with fewer chips.** Read the borrow formula as a choice. If A and B are different, $B_{out} = B$. If they are equal, $B_{out} = B_{in}$. This can be built without any NOT gate:",
    "$$x = A \\oplus B, \\quad D = x \\oplus B_{in}$$",
    "$$t = B \\oplus B_{in}, \\quad g = x \\cdot t$$",
    "$$B_{out} = B_{in} \\oplus g$$",
    "**Check both cases.** If x = 0, then g = 0 and $B_{out} = B_{in}$. If x = 1, then g = t and",
    "$$B_{out} = B_{in} \\oplus B \\oplus B_{in} = B$$",
    "because a bit XORed with itself is 0. Both cases are right.",
    "**An example.** A = 0, B = 1, $B_{in}$ = 0 gives D = 1 and $B_{out}$ = 1. The borrow is worth −2:",
    "$$0 - 1 = -2 + 1 = -1$$",
    "Gates used: four XOR (one 74HC86) and one AND (74HC08).",
  ],
  circuitDiagram: s2FullSubtractorTheoryDiagram,
};
