import { type TheorySection } from "@/labs/lab-content.types";
import { s2GateMinimizationTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/02-gate-level-minimization";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "The same logic function can be built in many ways. A good designer looks for the one with the fewest gates, because it is cheaper, smaller and needs less power. This search is called minimization. We follow one example from the truth table to the finished circuit.",
    "**The function.** F is 1 for the input combinations 5, 6 and 7:",
    "$$F(A,B,C) = \\sum m(5,6,7)$$",
    "**Step 1: write it down directly.** Each 1 in the truth table gives one product term (5 = 101, 6 = 110, 7 = 111):",
    "$$F = A\\overline{B}C + AB\\overline{C} + ABC$$",
    "This works, but needs nine literals. A literal is one appearance of a variable.",
    "**Step 2: use a Karnaugh map.** The map arranges the eight cells so that neighbours differ in exactly one variable. If two neighbours are both 1, that variable does not matter and drops out.",
    "Cells 6 and 7 differ only in C, so they merge:",
    "$$AB\\overline{C} + ABC = AB$$",
    "Cells 5 and 7 differ only in B, so they merge too. A cell may be used twice:",
    "$$A\\overline{B}C + ABC = AC$$",
    "The result is the minimal **two-level** form, two AND gates and one OR gate:",
    "$$\\boxed{F = AB + AC}$$",
    "**Step 3: take out the common factor.** A appears in both terms:",
    "$$\\boxed{F = A(B + C)}$$",
    "Now one OR gate and one AND gate are enough. This is called a **multi-level** form.",
    "**Comparison:**",
    "$$\\begin{array}{l|ccc} & \\text{gates} & \\text{literals} & \\text{inputs} \\\\ \\hline AB + AC & 3 & 4 & 6 \\\\ A(B+C) & 2 & 3 & 4 \\end{array}$$",
    "**Is factoring always better?** It saves gates, but in larger functions the signal has to pass more gates one after the other, and each one adds its delay. So there is a choice between a small circuit and a fast one. In our example both circuits are two gates deep, and the saving costs nothing.",
    "**The proof is the experiment.** Both circuits must agree for all eight input combinations. F is 1 only if A is 1 and at least one of B and C is 1.",
  ],
  circuitDiagram: s2GateMinimizationTheoryDiagram,
};
