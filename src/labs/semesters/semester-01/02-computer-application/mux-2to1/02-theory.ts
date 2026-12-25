import { type TheorySection } from "@/labs/lab-content.types";
import { mux2to1TheoryDiagram } from "@/labs/schematics/semester-01/02-computer-application/mux-2to1";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **multiplexer** (MUX) is a switch without moving parts. The 2:1 type has two data inputs, A and B, and one output Y. A third input S decides who gets through:",
    "$$\\begin{array}{c|c} S & Y \\\\ \\hline 0 & A \\\\ 1 & B \\end{array}$$",
    "**As a formula.** One term for each line of the table:",
    "$$\\boxed{Y = A\\,\\overline{S} + B\\,S}$$",
    "**Check it.** Put S = 0. The second term vanishes:",
    "$$Y = A \\cdot 1 + B \\cdot 0 = A$$",
    "Put S = 1, and the first one vanishes:",
    "$$Y = A \\cdot 0 + B \\cdot 1 = B$$",
    "**From the formula to the circuit.** Each sign is one gate. The NOT gate makes $\\overline{S}$. The two AND gates work like doors: one is open while the other is closed. The OR gate joins both paths.",
    "Gates used: one NOT (74HC04), two AND (74HC08) and one OR (74HC32).",
    "**Larger multiplexers** work in the same way. With $n$ select lines they choose between $2^n$ inputs.",
    "**Where it is used:** to send several signals over one wire in turn, and inside a processor to choose where the next number comes from. The logic cells of FPGA chips are multiplexers too.",
  ],
  circuitDiagram: mux2to1TheoryDiagram,
};
