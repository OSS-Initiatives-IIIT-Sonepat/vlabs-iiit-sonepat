import { type LabSection } from "@/labs/lab-content.types";
import { s2FullAdderTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/04-01-full-adder";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "When you add two long numbers by hand, each column has *three* digits to add: one from each number, and the carry from the column to the right. A **full adder** does this for one binary column. Its inputs are A, B and the carry-in $C_{in}$. Its outputs are the Sum and the carry-out $C_{out}$.",
    "**Sum.** It is 1 if an odd number of inputs are 1:",
    "$$\\boxed{S = A \\oplus B \\oplus C_{in}}$$",
    "**Carry.** It is 1 if at least two inputs are 1. Either A and B are both 1, or one of them is 1 and a carry comes in:",
    "$$\\boxed{C_{out} = AB + C_{in}(A \\oplus B)}$$",
    "**Built from two half adders.** The first adds A and B, the second adds the carry to the result:",
    "$$x = A \\oplus B, \\quad S = x \\oplus C_{in}$$",
    "$$C_{out} = AB + C_{in}\\,x$$",
    "An OR gate joins the two carries. They can never be 1 at the same time.",
    "$$\\begin{array}{ccc|cc} A & B & C_{in} & S & C_{out} \\\\ \\hline 0 & 0 & 0 & 0 & 0 \\\\ 0 & 0 & 1 & 1 & 0 \\\\ 0 & 1 & 0 & 1 & 0 \\\\ 0 & 1 & 1 & 0 & 1 \\\\ 1 & 0 & 0 & 1 & 0 \\\\ 1 & 0 & 1 & 0 & 1 \\\\ 1 & 1 & 0 & 0 & 1 \\\\ 1 & 1 & 1 & 1 & 1 \\end{array}$$",
    "**Read the outputs as a number.** $C_{out}$ is worth 2 and S is worth 1. For A = B = $C_{in}$ = 1:",
    "$$1 + 1 + 1 = 3 = 11_2$$",
    "**Larger numbers.** Connect the carry-out of each full adder to the carry-in of the next. Four of them add 4-bit numbers.",
    "Gates used: two XOR (74HC86), two AND (74HC08) and one OR (74HC32).",
  ],
  circuitDiagram: s2FullAdderTheoryDiagram,
};
