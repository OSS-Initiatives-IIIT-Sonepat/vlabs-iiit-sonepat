import { type LabSection } from "@/labs/lab-content.types";
import { mod5CounterTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/17-mod5-counter";

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **counter** goes one state further with every clock pulse. The one in this experiment has five states, 0 to 4, and then starts again. It is called a MOD-5 counter.",
    "**How many flip-flops?** With $n$ flip-flops there are $2^n$ states, and we need at least five:",
    "$$\\boxed{2^n \\ge N}$$",
    "$$2^2 = 4 < 5 \\le 8 = 2^3 \\;\\Rightarrow\\; n = 3$$",
    "We call them A (lowest bit), B and C (highest bit). Three of the eight states must be skipped.",
    "**The ripple idea.** A JK flip-flop with J = K = 1 toggles at every falling edge of its clock. Only A gets the external clock. The output of A is the clock of B, and the output of B is the clock of C. A change runs from stage to stage like a ripple on water, so this is an *asynchronous* counter.",
    "**Counting up.** Use $Q_A$ and $Q_B$ as the clocks of the next stage. When a bit goes from 1 to 0, the next one toggles. That is exactly how a carry works. Without more logic the counter runs from 000 to 111.",
    "**Stopping at 4.** After 100 comes 101. This is the first state in which $Q_A$ and $Q_C$ are both 1, so a NAND gate can recognise it and clear all three flip-flops:",
    "$$\\boxed{\\overline{CLR} = \\overline{Q_A \\cdot Q_C}}$$",
    "The state 101 lasts only some nanoseconds. You never see it on the LEDs.",
    "$$000 \\to 001 \\to 010 \\to 011 \\to 100 \\to 000$$",
    "**Counting down.** Use the inverted outputs $\\overline{Q_A}$ and $\\overline{Q_B}$ as clocks instead. The counter then runs backwards, and after 000 comes 111.",
    "**Starting again at 4.** The state 111 is recognised by a NAND gate with three inputs:",
    "$$\\boxed{\\overline{CLR_{A,B}} = \\overline{Q_A \\cdot Q_B \\cdot Q_C}}$$",
    "It clears only A and B. C stays 1, so 111 turns into 100, which is 4:",
    "$$100 \\to 011 \\to 010 \\to 001 \\to 000 \\to 100$$",
    "Clearing A and B makes their inverted outputs *rise*. The flip-flops react only to falling edges, so nothing toggles by mistake.",
    "**If it starts in an unused state** it finds its own way. Going up, 110 leads to 111 and then to 000. Going down, 110 leads to 101 and then to 100. Such a counter is called self-starting.",
    "**The price of the ripple.** The delays of the stages add up, and this limits the clock frequency:",
    "$$f_{max} \\approx \\frac{1}{n\\,t_{pd} + t_{decode}}$$",
    "In a synchronous counter all flip-flops get the clock at the same time, so it can run faster.",
    "**Dividing by five.** $Q_C$ is 1 once in every five clock pulses:",
    "$$f_{out} = \\frac{f_{clk}}{5}$$",
  ],
  circuitDiagram: mod5CounterTheoryDiagram,
};
