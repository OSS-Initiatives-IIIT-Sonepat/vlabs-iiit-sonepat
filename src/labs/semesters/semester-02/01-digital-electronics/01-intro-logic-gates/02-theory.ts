import { type LabSection } from "@/labs/lab-content.types";
import { s2IntroLogicGatesTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/01-intro-logic-gates";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A computer does everything with only two states: 0 and 1. In this lab a 0 is a voltage near 0 V and a 1 is a voltage near +5 V. A **logic gate** is a small circuit that looks at one or more such inputs and decides on one output.",
    "What a gate does is written in a **truth table**: one line for each combination of the inputs. Two inputs have $2^2 = 4$ combinations, three have $2^3 = 8$.",
    "**NOT** (74HC04) turns the input around:",
    "$$Y = \\overline{A}$$",
    "**AND** (74HC08) gives 1 only if *all* inputs are 1:",
    "$$Y = A \\cdot B$$",
    "**OR** (74HC32) gives 1 if *at least one* input is 1:",
    "$$Y = A + B$$",
    "**NAND** (74HC00) and **NOR** (74HC02) are AND and OR with an inverted output:",
    "$$Y = \\overline{A \\cdot B}, \\quad Y = \\overline{A + B}$$",
    "**XOR** (74HC86) gives 1 if the inputs are *different*:",
    "$$Y = A \\oplus B = A\\overline{B} + \\overline{A}B$$",
    "**XNOR** (74HC7266) gives 1 if they are *equal*:",
    "$$Y = \\overline{A \\oplus B} = AB + \\overline{A}\\,\\overline{B}$$",
    "(The similar 74HC266 has open-drain outputs and would need a pull-up resistor to drive an LED.)",
    "**All truth tables together:**",
    "$$\\begin{array}{cc|ccc} A & B & \\text{AND} & \\text{OR} & \\text{XOR} \\\\ \\hline 0 & 0 & 0 & 0 & 0 \\\\ 0 & 1 & 0 & 1 & 1 \\\\ 1 & 0 & 0 & 1 & 1 \\\\ 1 & 1 & 1 & 1 & 0 \\end{array}$$",
    "$$\\begin{array}{cc|ccc} A & B & \\text{NAND} & \\text{NOR} & \\text{XNOR} \\\\ \\hline 0 & 0 & 1 & 1 & 1 \\\\ 0 & 1 & 1 & 0 & 0 \\\\ 1 & 0 & 1 & 0 & 0 \\\\ 1 & 1 & 0 & 0 & 1 \\end{array}$$",
    "The second table is the first one turned around.",
    "**Universal gates.** NAND alone is enough to build every other gate, and so is NOR. For example, a NAND with both inputs joined is an inverter:",
    "$$\\boxed{\\overline{A \\cdot A} = \\overline{A}}$$",
  ],
  circuitDiagram: s2IntroLogicGatesTheoryDiagram,
};
