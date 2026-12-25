import { type TheorySection } from "@/labs/lab-content.types";
import { muxBasedLogicTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/mux-based-logic";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A multiplexer is made to select signals. But it can do more: with the right wiring it becomes *any* logic gate you like. You do not need a new chip for every function, only different connections.",
    "**The multiplexer.** S selects one of two data inputs:",
    "$$Y = D_0\\,\\overline{S} + D_1\\,S$$",
    "**The idea.** Take a function f(A, B). Connect A to the select input S. For A = 0 the output is $D_0$, for A = 1 it is $D_1$. So the data inputs must hold what the function gives in each case:",
    "$$\\boxed{D_0 = f(0, B), \\quad D_1 = f(1, B)}$$",
    "Once A is fixed, only B is left. There are just four possibilities for each data input: 0, 1, B or $\\overline{B}$.",
    "**Example: AND.** If A = 0, the result is always 0. If A = 1, the result is B:",
    "$$D_0 = 0, \\quad D_1 = B$$",
    "$$Y = 0 \\cdot \\overline{A} + B \\cdot A = AB$$",
    "**Example: XOR.** If A = 0, the result is B. If A = 1, it is the opposite of B:",
    "$$D_0 = B, \\quad D_1 = \\overline{B}$$",
    "$$Y = B\\,\\overline{A} + \\overline{B}\\,A = A \\oplus B$$",
    "**All together:**",
    "$$\\begin{array}{l|cc} & D_0 & D_1 \\\\ \\hline \\text{AND} & 0 & B \\\\ \\text{OR} & B & 1 \\\\ \\text{XOR} & B & \\overline{B} \\\\ \\text{XNOR} & \\overline{B} & B \\end{array}$$",
    "**Larger functions.** A multiplexer with $n$ select lines has $2^n$ data inputs, one for each line of the truth table. Write the result column on the data inputs, and the function is finished, without any simplifying.",
    "**Where it is used:** the logic chips called FPGAs contain many thousands of small tables read by multiplexers. Programming such a chip means filling the tables.",
  ],
  circuitDiagram: muxBasedLogicTheoryDiagram,
};
