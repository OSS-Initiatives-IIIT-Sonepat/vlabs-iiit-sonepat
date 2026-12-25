import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/03-FEE/kirchhoff-laws";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Ohm's law is enough for one resistor. As soon as several branches and sources are joined together, two more rules are needed. Gustav Kirchhoff stated them in 1845.",
    "**Current law (KCL).** Charge cannot pile up at a junction. Whatever flows into a node must flow out of it again:",
    "$$\\boxed{\\sum I_{in} = \\sum I_{out}}$$",
    "**Voltage law (KVL).** Walk once around any closed loop and add up the rises and drops of voltage. You are back where you started, so the total is zero:",
    "$$\\boxed{\\sum V = 0}$$",
    "**The circuit.** Two supplies, 9 V behind R1 = 1 kΩ and 6 V behind R2 = 2.2 kΩ, feed the same node A. R3 = 3.3 kΩ goes from there to ground. We want the voltage $V_A$.",
    "**Step 1.** Write each current with Ohm's law:",
    "$$I_1 = \\frac{9 - V_A}{1\\text{ k}\\Omega}, \\quad I_2 = \\frac{6 - V_A}{2.2\\text{ k}\\Omega}$$",
    "$$I_3 = \\frac{V_A}{3.3\\text{ k}\\Omega}$$",
    "**Step 2.** Put them into the current law $I_1 + I_2 = I_3$ and solve for $V_A$:",
    "$$V_A = \\frac{9/1 + 6/2.2}{1/1 + 1/2.2 + 1/3.3} = 6.67\\text{ V}$$",
    "**Step 3.** Go back to the currents:",
    "$$I_1 = 2.33\\text{ mA}$$",
    "$$I_2 = -0.31\\text{ mA}$$",
    "$$I_3 = 2.02\\text{ mA}$$",
    "**What the minus sign means.** Node A is at 6.67 V, higher than the 6 V supply. The current in R2 therefore flows the other way, *into* the 6 V supply. You need not guess the directions correctly beforehand: a wrong guess simply gives a negative result.",
    "Both laws hold for DC and AC and for any kind of component. Every other method of circuit analysis is built on them.",
  ],
  circuitDiagram,
};
