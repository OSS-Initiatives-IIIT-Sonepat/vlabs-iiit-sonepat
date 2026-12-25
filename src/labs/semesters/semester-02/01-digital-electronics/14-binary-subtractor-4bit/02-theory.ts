import { type LabSection } from "@/labs/lab-content.types";
import { binarySubtractor4bitTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/14-binary-subtractor-4bit";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Do we need a new circuit for subtraction? No. An adder can do it, if we add the *negative* of the second number.",
    "**The negative of a binary number** in 2's complement: invert all bits and add 1.",
    "$$-B = \\overline{B} + 1$$",
    "So subtraction becomes addition:",
    "$$\\boxed{A - B = A + \\overline{B} + 1}$$",
    '**The circuit.** Four XOR gates invert B, because $B \\oplus 1 = \\overline{B}$. The "+1" is free: tie the carry-in $C_0$ of the adder to 1. The 74HC283 does the rest.',
    "**Example 1:** 9 − 5. B = 0101, so $\\overline{B}$ = 1010.",
    "$$1001 + 1010 + 1 = 1\\,0100$$",
    "The carry-out is 1 and the sum is 0100 = 4. Correct.",
    "**Example 2:** 5 − 9. B = 1001, so $\\overline{B}$ = 0110.",
    "$$0101 + 0110 + 1 = 0\\,1100$$",
    "The carry-out is 0. This says that the result is negative. To read its size, invert and add 1:",
    "$$\\overline{1100} + 1 = 0011 + 1 = 0100$$",
    "The result is −4. Correct.",
    "**How to read the carry-out:**",
    "$$C_4 = 1:\\ A \\ge B, \\text{ no borrow}$$",
    "$$C_4 = 0:\\ A < B, \\text{ negative result}$$",
    "**Compared with subtractor stages.** Four full subtractors in a chain would also work, but they need about 20 gates.",
    "**One step further.** Do not tie the XOR gates to 1, but to a control line M, and connect M to $C_0$ as well. For M = 0 the circuit adds, for M = 1 it subtracts. This is how the arithmetic unit of a processor works.",
  ],
  circuitDiagram: binarySubtractor4bitTheoryDiagram,
};
