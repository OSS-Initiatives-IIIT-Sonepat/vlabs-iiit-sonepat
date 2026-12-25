import { type ExperimentDefinition } from "@/labs/experiments/types";
import { syncCounter74hc161TheoryDiagram } from "@/labs/schematics/semester-02/04-sequential-logic/01-sync-counter-74hc161";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "In a ripple counter each flip-flop waits for the one before it, and for a moment the outputs show wrong numbers. A **synchronous counter** avoids this. All flip-flops get the same clock and change together. Logic in front of them decides beforehand which ones may change.",
    "**Which bit changes when?** Write down some binary numbers in order and look: a bit changes exactly when *all lower bits are 1*.",
    "$$\\begin{array}{l|l} \\text{bit} & \\text{toggles when} \\\\ \\hline Q_0 & \\text{always} \\\\ Q_1 & Q_0 = 1 \\\\ Q_2 & Q_1 Q_0 = 11 \\\\ Q_3 & Q_2 Q_1 Q_0 = 111 \\end{array}$$",
    "Four flip-flops count from 0000 to 1111 and start again: $2^4 = 16$ states.",
    "**The chip.** The 74HC161 is such a counter and reacts to the rising clock edge. Its control inputs:",
    "$\\overline{CLR}$ = 0 sets all outputs to 0 *at once*, without the clock.",
    "$\\overline{LD}$ = 0 loads the number at D3 to D0, but only at the *next clock edge*.",
    "ENP and ENT must both be 1, or the counter stands still.",
    "RCO goes to 1 at the count 1111. It enables the next chip when you build counters with 8 or more bits.",
    "**Counting only to 9.** A decade counter has ten states, 0 to 9. When it has reached 9 = 1001, it should load 0000 instead of going on to 10. No earlier number has both $Q_3$ and $Q_0$ at 1, so one NAND gate recognises the 9:",
    "$$\\boxed{\\overline{LD} = \\overline{Q_3 \\cdot Q_0}}$$",
    "Loading waits for the clock, so 9 is shown for a full clock period and 0 follows cleanly.",
    "**Why not use clear?** $\\overline{CLR}$ does not wait. You would have to detect 10 = 1010, and this wrong number would appear for some nanoseconds.",
    "**For any MOD-N counter,** detect N − 1 when you use the synchronous load, and N when you use the asynchronous clear.",
    "**Pins.** CLR 1, CLK 2, D0 to D3 are 3 to 6, ENP 7, GND 8, LD 9, ENT 10, Q3 to Q0 are 11 to 14, RCO 15, VCC 16.",
  ],
  circuitDiagram: syncCounter74hc161TheoryDiagram,
};
