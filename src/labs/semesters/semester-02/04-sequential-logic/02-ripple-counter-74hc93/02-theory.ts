import { type ExperimentDefinition } from "@/labs/experiments/types";
import { rippleCounter74hc93TheoryDiagram } from "@/labs/schematics/semester-02/04-sequential-logic/02-ripple-counter-74hc93";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **ripple counter** is the simplest counter there is. It is a chain of flip-flops that toggle. Only the first one gets the clock, and each output is the clock of the next.",
    "**Why it counts.** Each stage toggles when the output before it falls from 1 to 0. This is exactly how a carry works: when a digit is full and goes back to 0, the next digit moves on.",
    "**Dividing the frequency.** Each stage needs two input pulses for one output pulse. After $n$ stages:",
    "$$\\boxed{f_{out} = \\frac{f_{clk}}{2^n}}$$",
    "Four stages have $2^4 = 16$ states and divide the clock by 16.",
    "**The weakness.** The change runs through the chain like a ripple, and every stage adds its delay. The last output settles only after",
    "$$t = n \\cdot t_{pd}$$",
    "On the way, wrong numbers appear for some nanoseconds. From 7 to 8, for example:",
    "$$0111 \\to 0110 \\to 0100 \\to 0000 \\to 1000$$",
    "Your eyes do not notice, but a fast circuit behind the counter may.",
    "**The chip.** The 74HC93 has two separate parts: one flip-flop (clock CKA, output QA) and a chain of three (clock CKB, outputs QB, QC, QD). A wire from QA to CKB joins them to one 4-bit counter. If both reset inputs R0(1) and R0(2) are 1, all outputs go to 0 at once.",
    "**Counting only to 9.** Let the counter reset itself as soon as it reaches 10 = 1010. In this number QB and QD are 1:",
    "$$\\boxed{R_{0(1)} = Q_B, \\quad R_{0(2)} = Q_D}$$",
    "No smaller number has both bits at 1, so no more gates are needed. The state 1010 lasts only some nanoseconds, and you see 0 to 9.",
    "**Pins.** CKB 1, R0(1) 2, R0(2) 3, VCC 5, QC 8, QB 9, GND 10, QD 11, QA 12, CKA 14. Take care: VCC and GND are *not* at the corners as on most chips.",
  ],
  circuitDiagram: rippleCounter74hc93TheoryDiagram,
};
