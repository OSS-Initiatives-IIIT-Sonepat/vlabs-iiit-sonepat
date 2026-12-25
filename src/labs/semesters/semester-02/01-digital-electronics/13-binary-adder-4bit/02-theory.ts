import { type LabSection } from "@/labs/lab-content.types";
import { binaryAdder4bitTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/13-binary-adder-4bit";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Add two binary numbers by hand, and you work from right to left, column by column, and take the carry along. A **ripple-carry adder** is exactly this in hardware: one full adder for each column, and each hands its carry to the next.",
    "**One column.** The full adder for bit $i$ gets $A_i$, $B_i$ and the carry $C_i$:",
    "$$P_i = A_i \\oplus B_i, \\quad G_i = A_i \\cdot B_i$$",
    "$$\\boxed{S_i = P_i \\oplus C_i}$$",
    "$$\\boxed{C_{i+1} = G_i + P_i C_i}$$",
    "$G_i$ means that the column *generates* a carry by itself (both bits are 1). $P_i$ means that it *propagates* one that comes in (exactly one bit is 1).",
    "**An example:** 11 + 6. The top line shows the carries.",
    "$$\\begin{array}{rccccc} \\text{carry} & 1 & 1 & 1 & 0 & \\\\ A = 11 & & 1 & 0 & 1 & 1 \\\\ B = 6 & & 0 & 1 & 1 & 0 \\\\ \\hline 17 & 1 & 0 & 0 & 0 & 1 \\end{array}$$",
    "The fifth bit is the carry-out. The largest possible result is 15 + 15 + 1 = 31, so five bits are always enough.",
    "**The parts.** Each full adder needs 2 XOR, 2 AND and 1 OR gate. Four of them need 8, 8 and 4, which fit exactly into two 74HC86, two 74HC08 and one 74HC32.",
    "**The weakness.** The carry must ripple through all stages. The last sum bit is right only when all the carries before it have settled. Each stage adds an AND and an OR delay:",
    "$$t \\approx 4\\,(t_{AND} + t_{OR}) + t_{XOR}$$",
    "With 32 bits it takes about eight times as long. Fast adders, such as the 74HC283, therefore calculate all carries at once. This is called carry look-ahead.",
  ],
  circuitDiagram: binaryAdder4bitTheoryDiagram,
};
