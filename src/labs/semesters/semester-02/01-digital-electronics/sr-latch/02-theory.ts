import { type TheorySection } from "@/labs/lab-content.types";
import { srLatchTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/sr-latch";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Press a bell push, and the bell stops when you let go. Press a light switch, and the light stays. An **SR latch** is the electronic switch: a short pulse is enough, and it keeps its state. It is the simplest memory for one bit.",
    "**How it remembers.** Two NAND gates are connected crosswise. The output of each is an input of the other. Each holds the other in its state, so the latch has two stable positions.",
    "**Active LOW.** The inputs of the 74HC279 are called $\\overline{S}$ (set) and $\\overline{R}$ (reset). They rest at 1 and act when they go to 0:",
    "$$\\begin{array}{cc|cl} \\overline{S} & \\overline{R} & Q & \\\\ \\hline 1 & 1 & Q_n & \\text{hold} \\\\ 0 & 1 & 1 & \\text{set} \\\\ 1 & 0 & 0 & \\text{reset} \\\\ 0 & 0 & 1 & \\text{forbidden} \\end{array}$$",
    "In one formula, with S = 1 when set is active and R = 1 when reset is active:",
    "$$\\boxed{Q_{n+1} = S + \\overline{R}\\,Q_n, \\quad S \\cdot R = 0}$$",
    "**Why forbidden?** With both inputs at 0, both gate outputs go to 1, although one should be the opposite of the other. If both inputs then return to 1 together, nobody can say which state the latch will fall into.",
    "**No clock.** The latch reacts at once to every change of its inputs. A flip-flop waits for a clock edge.",
    "**A practical use.** The contacts of a push-button bounce and close several times within some milliseconds. A latch takes the first contact and ignores the rest. Latches are also the core inside D and JK flip-flops. The 74HC279 contains four of them.",
  ],
  circuitDiagram: srLatchTheoryDiagram,
};
