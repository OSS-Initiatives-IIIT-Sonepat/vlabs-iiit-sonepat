import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/03-FEE/superposition-theorem";
export const theory: TheorySection = {
  circuitDiagram,
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A circuit with two sources looks complicated. The superposition theorem lets you look at one source at a time. In a linear circuit, the current in any branch is the sum of the currents that each source would cause alone:",
    "$$\\boxed{I = I' + I''}$$",
    "**Switching a source off.** All other sources must be set to zero, but their place in the circuit remains. A voltage source of 0 V is a piece of wire, so replace it with a **short circuit**. A current source of 0 A is an **open circuit**.",
    "**The circuit.** V1 = 9 V feeds the common node through R1 = 1 kΩ, and V2 = 6 V feeds it through R2 = 2.2 kΩ. The load R3 = 3.3 kΩ goes from the node to ground.",
    "**V1 alone.** V2 is a short, so R2 lies in parallel with R3:",
    "$$R_2 \\parallel R_3 = \\frac{2.2 \\times 3.3}{2.2 + 3.3} = 1.32\\text{ k}\\Omega$$",
    "$$V' = 9 \\times \\frac{1.32}{1 + 1.32} = 5.12\\text{ V}$$",
    "$$I' = \\frac{5.12}{3.3} = 1.55\\text{ mA}$$",
    "**V2 alone.** V1 is a short, so R1 lies in parallel with R3:",
    "$$R_1 \\parallel R_3 = \\frac{1 \\times 3.3}{1 + 3.3} = 0.767\\text{ k}\\Omega$$",
    "$$V'' = 6 \\times \\frac{0.767}{2.2 + 0.767} = 1.55\\text{ V}$$",
    "$$I'' = \\frac{1.55}{3.3} = 0.47\\text{ mA}$$",
    "**Both together.** Add the parts, with their signs:",
    "$$I = 1.55 + 0.47 = 2.02\\text{ mA}$$",
    "**Where it does not work.** The circuit must be linear, so there may be no diodes or transistors in it. It also does not work for power. Power goes with the square of the current, and $(I' + I'')^2$ is not $I'^2 + I''^2$.",
  ],
};
