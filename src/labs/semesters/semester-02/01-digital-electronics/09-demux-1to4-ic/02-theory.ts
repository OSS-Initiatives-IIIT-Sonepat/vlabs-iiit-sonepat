import { type TheorySection } from "@/labs/lab-content.types";
import { s2Demux1to4IcTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/09-demux-1to4-ic";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **demultiplexer** (DEMUX) does the opposite of a multiplexer. One signal comes in, and the select lines decide which of several outputs it leaves by. Think of a postal worker who puts each letter into the right box.",
    "**The chip.** The 74HC139 contains two separate 1:4 demultiplexers. Each has an enable input $\\overline{G}$, two select inputs A (lowest bit) and B, and four outputs $Y_0$ to $Y_3$.",
    "**Everything is active LOW.** This is the point where most mistakes happen. The chip works when $\\overline{G}$ is 0. The *selected* output goes to 0, and all others stay at 1:",
    "$$\\begin{array}{ccc|cccc} \\overline{G} & B & A & Y_0 & Y_1 & Y_2 & Y_3 \\\\ \\hline 1 & \\times & \\times & 1 & 1 & 1 & 1 \\\\ 0 & 0 & 0 & 0 & 1 & 1 & 1 \\\\ 0 & 0 & 1 & 1 & 0 & 1 & 1 \\\\ 0 & 1 & 0 & 1 & 1 & 0 & 1 \\\\ 0 & 1 & 1 & 1 & 1 & 1 & 0 \\end{array}$$",
    "× means that the input does not matter.",
    "**As formulas,** with $G = 1$ when the chip is enabled:",
    "$$\\boxed{\\begin{aligned} Y_0 &= \\overline{G\\,\\overline{B}\\,\\overline{A}} & Y_1 &= \\overline{G\\,\\overline{B}\\,A} \\\\ Y_2 &= \\overline{G\\,B\\,\\overline{A}} & Y_3 &= \\overline{G\\,B\\,A} \\end{aligned}}$$",
    "**How the LEDs are connected.** The selected output is at 0 V, so an LED from the output to ground would show the wrong thing. Each LED goes from +5 V through its resistor *into* the output. Only the LED at the selected output has a voltage across it, and it lights.",
    "**Decoder or demultiplexer?** It is the same chip. Tie $\\overline{G}$ to 0, and it is a decoder that marks one of four lines. Feed a data signal into $\\overline{G}$, and it is a demultiplexer: the signal appears at the output you have selected.",
    "**Where it is used:** to select one of several memory or I/O chips from an address.",
  ],
  circuitDiagram: s2Demux1to4IcTheoryDiagram,
};
