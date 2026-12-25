import { type TheorySection } from "@/labs/lab-content.types";
import { jkTFlipFlopTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/16-jk-t-flip-flop";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "The SR latch has an input combination that must never be used, with both inputs active. The **JK flip-flop** gives it a useful meaning: the output *toggles*, that is, it changes to the opposite. J means set and K means reset.",
    "$$\\begin{array}{cc|cl} J & K & Q_{n+1} & \\\\ \\hline 0 & 0 & Q_n & \\text{hold} \\\\ 0 & 1 & 0 & \\text{reset} \\\\ 1 & 0 & 1 & \\text{set} \\\\ 1 & 1 & \\overline{Q_n} & \\text{toggle} \\end{array}$$",
    "All four lines in one formula:",
    "$$\\boxed{Q_{n+1} = J\\,\\overline{Q_n} + \\overline{K}\\,Q_n}$$",
    "**Check the toggle.** Put J = K = 1. The second term vanishes:",
    "$$Q_{n+1} = 1 \\cdot \\overline{Q_n} + 0 \\cdot Q_n = \\overline{Q_n}$$",
    "**When does it change?** The 74HC76 reacts to the *falling* edge of the clock, from 1 to 0. Watch for this when you press the clock button: the output changes when you let go. The inputs $\\overline{SET}$ and $\\overline{CLR}$ act at once, without the clock, and are active LOW.",
    "**T flip-flop.** Join J and K, and call the common input T. Only two lines of the table remain: hold for T = 0, toggle for T = 1.",
    "$$\\boxed{Q_{n+1} = T \\oplus Q_n}$$",
    "**Dividing the frequency.** With T = 1 the output changes once per clock cycle. It needs two clock cycles for one cycle of its own, so each stage halves the frequency. After $n$ stages:",
    "$$f_{out} = \\frac{f_{clk}}{2^n}$$",
    "A quartz watch works this way: 15 stages turn 32 768 Hz into exactly one pulse per second.",
  ],
  circuitDiagram: jkTFlipFlopTheoryDiagram,
};
