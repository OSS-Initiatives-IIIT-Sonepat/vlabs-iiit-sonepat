import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/03-FEE/norton-theorem";
export const theory: TheorySection = {
  id: "theory",
  circuitDiagram,
  type: "text",
  title: "Theory",
  paragraphs: [
    "Norton's theorem is the twin of Thevenin's. It also replaces a whole linear circuit with just two parts, but it uses a current source: $I_N$ in *parallel* with a resistance $R_N$.",
    "**Finding $I_N$.** Join the two terminals with an ammeter. An ammeter is practically a short, and the current through it is the Norton current.",
    "**Finding $R_N$.** Switch the sources off and measure the resistance between the terminals. It is the same resistance as in Thevenin's theorem.",
    "**How the two are linked.** Both describe the same circuit, so the open-circuit voltage must agree:",
    "$$\\boxed{I_N = \\frac{V_{oc}}{R_N}}$$",
    "**The circuit.** 9 V feeds a divider of R1 = 1 kΩ and R2 = 2.2 kΩ. The short bypasses R2, so only R1 limits the current:",
    "$$I_N = \\frac{9}{1\\text{ k}\\Omega} = 9.00\\text{ mA}$$",
    "$$R_N = \\frac{1 \\times 2.2}{1 + 2.2} = 688\\ \\Omega$$",
    "**Check:** the open terminals show $V_{oc} = 6.19$ V, and",
    "$$\\frac{6.19}{688} = 9.00\\text{ mA}$$",
    "**With a load.** The Norton current divides between $R_N$ and the load. For $R_L = 3.3$ kΩ:",
    "$$\\boxed{I_L = I_N\\,\\frac{R_N}{R_N + R_L}}$$",
    "$$I_L = 9.00 \\times \\frac{688}{688 + 3300} = 1.55\\text{ mA}$$",
    "$$V_L = 1.55 \\times 3.3 = 5.12\\text{ V}$$",
    "**Take care.** Shorting the output is safe here, because R1 limits the current to 9 mA. Never do it with a battery or a mains supply. There, calculate $I_N$ from $V_{oc}$ and $R_N$ instead.",
  ],
};
