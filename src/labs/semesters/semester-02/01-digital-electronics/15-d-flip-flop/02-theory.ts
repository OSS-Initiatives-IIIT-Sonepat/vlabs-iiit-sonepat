import { type TheorySection } from "@/labs/lab-content.types";
import { dFlipFlopTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/15-d-flip-flop";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "The gates so far forget everything: change the input and the output changes. A **D flip-flop** remembers one bit. It looks at its input D only at one moment, the rising edge of the clock. Until the next edge it holds this value, no matter what D does. It works like a camera that takes a picture at each clock pulse.",
    "$$\\boxed{Q_{n+1} = D}$$",
    "$Q_{n+1}$ is the output after the clock edge.",
    "$$\\begin{array}{cc|c} \\text{clock} & D & Q_{n+1} \\\\ \\hline \\uparrow & 0 & 0 \\\\ \\uparrow & 1 & 1 \\\\ 0 \\text{ or } 1 & \\times & Q_n \\end{array}$$",
    "**Preset and clear.** The 74HC74 has two more inputs that act at once, without waiting for the clock. $\\overline{PRE} = 0$ forces Q to 1, and $\\overline{CLR} = 0$ forces Q to 0. Both are active LOW, so tie them to 1 when you do not need them.",
    "**Timing.** As with a camera, the subject must not move while the picture is taken. D has to be stable for a short time before the edge (**setup time**) and after it (**hold time**). These are some nanoseconds.",
    "**Dividing by two.** Connect $\\overline{Q}$ to D. Now the flip-flop always takes the opposite of its own state, so it changes at every clock edge. Two edges make one full cycle of the output:",
    "$$f_{out} = \\frac{f_{clk}}{2}$$",
    "**Where it is used:** a row of D flip-flops is a register, and registers are the memory inside every processor. The 74HC74 contains two flip-flops.",
  ],
  circuitDiagram: dFlipFlopTheoryDiagram,
};
