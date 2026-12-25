import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/03-FEE/thevenin-theorem";
export const theory: TheorySection = {
  circuitDiagram,
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Suppose you want to connect many different loads to the same circuit. Must you solve the whole circuit again each time? Thevenin's theorem says no. Seen from two terminals A and B, *any* linear circuit behaves like one voltage source $V_{th}$ in series with one resistor $R_{th}$.",
    "**Finding $V_{th}$.** Take the load away and measure or calculate the voltage between the open terminals.",
    "**Finding $R_{th}$.** Switch the sources off (replace a voltage source with a short) and find the resistance between the terminals.",
    "**The circuit.** 9 V feeds a divider of R1 = 1 kΩ and R2 = 2.2 kΩ. The terminals are the two ends of R2:",
    "$$V_{th} = 9 \\times \\frac{2.2}{1 + 2.2} = 6.19\\text{ V}$$",
    "With the supply replaced by a short, R1 and R2 are in parallel:",
    "$$R_{th} = \\frac{1 \\times 2.2}{1 + 2.2} = 688\\ \\Omega$$",
    "**Any load is now easy.** The whole circuit has become a simple series circuit:",
    "$$\\boxed{I_L = \\frac{V_{th}}{R_{th} + R_L}}$$",
    "$$V_L = I_L R_L$$",
    "**Load of 3.3 kΩ:**",
    "$$I_L = \\frac{6.19}{688 + 3300} = 1.55\\text{ mA}$$",
    "$$V_L = 1.55 \\times 3.3 = 5.12\\text{ V}$$",
    "**Load of 4.7 kΩ:**",
    "$$I_L = \\frac{6.19}{688 + 4700} = 1.15\\text{ mA}$$",
    "$$V_L = 1.15 \\times 4.7 = 5.40\\text{ V}$$",
    "In the experiment you measure both loads on the original divider, then build the equivalent circuit and measure again. The load cannot tell the difference.",
  ],
};
