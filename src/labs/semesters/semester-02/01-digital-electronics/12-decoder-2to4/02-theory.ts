import { type TheorySection } from "@/labs/lab-content.types";
import { s2Decoder2to4TheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/12-decoder-2to4";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **decoder** reads a binary number and switches on the output line with that number. Two input bits can form four numbers, so a 2:4 decoder has four outputs. Exactly one of them is 1 at any time.",
    "$$\\begin{array}{cc|cccc} A & B & Y_0 & Y_1 & Y_2 & Y_3 \\\\ \\hline 0 & 0 & 1 & 0 & 0 & 0 \\\\ 0 & 1 & 0 & 1 & 0 & 0 \\\\ 1 & 0 & 0 & 0 & 1 & 0 \\\\ 1 & 1 & 0 & 0 & 0 & 1 \\end{array}$$",
    "**From the table to the gates.** Each output is 1 for a single combination of the inputs. An AND gate recognises it if every input that must be 0 is inverted first:",
    "$$\\boxed{\\begin{aligned} Y_0 &= \\overline{A}\\,\\overline{B} & Y_1 &= \\overline{A}\\,B \\\\ Y_2 &= A\\,\\overline{B} & Y_3 &= A\\,B \\end{aligned}}$$",
    "Such a product, which is 1 for exactly one combination, is called a **minterm**. A decoder produces all minterms of its inputs. With an OR gate behind it, it can therefore build any logic function.",
    "**Example.** A = 1 and B = 0:",
    "$$Y_2 = 1 \\cdot \\overline{0} = 1$$",
    "All other products contain a 0. Only LED 2 is on.",
    "**The circuit** needs two NOT gates (74HC04) for $\\overline{A}$ and $\\overline{B}$, and four AND gates, exactly one 74HC08.",
    "**Where it is used:** to select one of four memory chips, or one of four digits of a display. Two 2:4 decoders and an inverter make a 3:8 decoder.",
  ],
  circuitDiagram: s2Decoder2to4TheoryDiagram,
};
