import { type TheorySection } from "@/labs/lab-content.types";
import { s2BcdXs3ConverterTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/05-bcd-xs3-converter";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Digital systems use different codes for the same number, just as people use different languages. A **code converter** translates between them. Here we go from BCD to Excess-3.",
    "**BCD** (binary-coded decimal) writes each decimal digit with four bits, from 0000 for 0 to 1001 for 9. The six patterns from 1010 to 1111 do not occur.",
    "**Excess-3** adds 3 to every digit:",
    "$$\\boxed{\\text{XS-3} = \\text{BCD} + 0011_2}$$",
    "**Why add 3?** It makes the code *self-complementing*: invert all bits, and you get the 9's complement of the digit. For example, 2 is 0101. Inverted it is 1010, which is the code of 7, and 2 + 7 = 9. This lets an adder subtract decimal numbers too.",
    "**Finding the logic.** Call the BCD bits A (highest), B, C, D and the outputs W, X, Y, Z. Fill in a Karnaugh map for each output. The six patterns that never occur may be used as 0 or 1, whichever helps. The result is:",
    "$$\\boxed{\\begin{aligned} W &= A + B(C + D) \\\\ X &= B \\oplus (C + D) \\\\ Y &= \\overline{C \\oplus D} \\\\ Z &= \\overline{D} \\end{aligned}}$$",
    "The term C + D appears twice, so one OR gate can serve both W and X.",
    "**Check with 5.** The BCD code is 0101, so B = D = 1 and A = C = 0:",
    "$$W = 0 + 1 \\cdot (0 + 1) = 1$$",
    "$$X = 1 \\oplus (0 + 1) = 0$$",
    "$$Y = \\overline{0 \\oplus 1} = 0, \\quad Z = \\overline{1} = 0$$",
    "The output is 1000, which is 8 = 5 + 3.",
    "**In the circuit** two OR gates, one AND, two XOR and two NOT gates are used. They sit in a 74HC32, 74HC08, 74HC86 and 74HC04. Four LEDs show W (red), X (yellow), Y (green) and Z (blue).",
  ],
  circuitDiagram: s2BcdXs3ConverterTheoryDiagram,
};
