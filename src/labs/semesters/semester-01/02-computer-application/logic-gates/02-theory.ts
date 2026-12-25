import { type TheorySection } from "@/labs/lab-content.types";
import { logicGatesTheoryDiagram } from "@/labs/schematics/semester-01/02-computer-application/logic-gates";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Every digital device, from a pocket calculator to a supercomputer, is made of a few kinds of small circuits called **logic gates**. A gate has one or two inputs that are 0 or 1, and gives one output that is 0 or 1. In this lab 0 V means 0 and +5 V means 1.",
    "**The three basic gates** follow everyday words. *Not:* the output is the opposite. *And:* both must be 1. *Or:* at least one must be 1.",
    "$$\\text{NOT:}\\ Y = \\overline{A}$$",
    "$$\\text{AND:}\\ Y = A \\cdot B$$",
    "$$\\text{OR:}\\ Y = A + B$$",
    "**Four more** are made from these:",
    "$$\\text{NAND:}\\ Y = \\overline{A \\cdot B}$$",
    "$$\\text{NOR:}\\ Y = \\overline{A + B}$$",
    "$$\\text{XOR:}\\ Y = A \\oplus B$$",
    "$$\\text{XNOR:}\\ Y = \\overline{A \\oplus B}$$",
    "XOR gives 1 when the inputs are different, XNOR when they are equal.",
    "**Truth tables** list the output for every combination of inputs. Two inputs have $2^2 = 4$ combinations:",
    "$$\\begin{array}{cc|ccc} A & B & \\text{AND} & \\text{OR} & \\text{XOR} \\\\ \\hline 0 & 0 & 0 & 0 & 0 \\\\ 0 & 1 & 0 & 1 & 1 \\\\ 1 & 0 & 0 & 1 & 1 \\\\ 1 & 1 & 1 & 1 & 0 \\end{array}$$",
    "For NAND, NOR and XNOR, turn each result around.",
    "**De Morgan's rules** connect AND and OR. They are the most useful tool for changing one circuit into another:",
    "$$\\boxed{\\overline{A \\cdot B} = \\overline{A} + \\overline{B}}$$",
    "$$\\boxed{\\overline{A + B} = \\overline{A} \\cdot \\overline{B}}$$",
    "One result is that NAND gates alone, or NOR gates alone, can build every other circuit.",
    "**The chips.** We use the 74HC family at 5 V. The 74HC04 holds six NOT gates. The 74HC08 (AND), 74HC32 (OR), 74HC00 (NAND), 74HC02 (NOR) and 74HC86 (XOR) hold four gates each. XNOR is an XOR followed by a NOT. An LED at the output lights for a 1.",
  ],
  circuitDiagram: logicGatesTheoryDiagram,
};
