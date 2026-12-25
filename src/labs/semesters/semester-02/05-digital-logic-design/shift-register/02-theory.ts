import { type TheorySection } from "@/labs/lab-content.types";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "One flip-flop stores one bit. Put several side by side and give them the same clock, and you have a **register** that stores a whole word. The registers of a processor are built this way.",
    "**The chip.** The 74HC273 holds eight D flip-flops. At each rising edge of CLK they all take over their inputs at the same moment:",
    "$$\\boxed{Q_i = D_i \\quad (i = 0 \\dots 7)}$$",
    "Between two edges you may change the inputs as you like. The outputs do not move. Try this in the experiment: it is the whole point of a register.",
    "**Clearing.** $\\overline{MR}$ (master reset) is active LOW. Pull it to 0, and all outputs become 0 at once, without a clock. In normal use it is tied to 1.",
    "**Four ways to move data.** Data can enter a register one bit at a time (*serial*) or all bits together (*parallel*), and leave it in the same two ways:",
    "$$\\begin{array}{l|cc} & \\text{in} & \\text{out} \\\\ \\hline \\text{SISO} & \\text{serial} & \\text{serial} \\\\ \\text{SIPO} & \\text{serial} & \\text{parallel} \\\\ \\text{PISO} & \\text{parallel} & \\text{serial} \\\\ \\text{PIPO} & \\text{parallel} & \\text{parallel} \\end{array}$$",
    "**Ours is PIPO.** All eight bits come in with one clock edge and are all visible at once. This is the fastest way, but it needs one wire for each bit.",
    "**It does not shift.** The eight flip-flops are not connected to each other. If each output fed the next input, the bits would move on by one place with every clock. That is a shift register; see the experiment with the 74HC194.",
    "**Where it is used:** the output port of a microprocessor. The processor writes a byte into the register and goes on with its work, while the register keeps the lamps or motors in that state.",
  ],
};
