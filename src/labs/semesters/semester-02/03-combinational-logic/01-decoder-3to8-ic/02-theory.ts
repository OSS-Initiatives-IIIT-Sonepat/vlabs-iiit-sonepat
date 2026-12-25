import { type ExperimentDefinition } from "@/labs/experiments/types";
import { decoder3to8IcTheoryDiagram } from "@/labs/schematics/semester-02/03-combinational-logic/01-decoder-3to8-ic";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A **decoder** reads a binary number and activates the output line with that number. Three input bits form the numbers 0 to 7, so there are eight outputs.",
    "**The chip.** The 74HC138 has the address inputs $A_2$, $A_1$ and $A_0$. The number of the selected output is:",
    "$$\\boxed{n = 4A_2 + 2A_1 + A_0}$$",
    "For example, 101 gives $4 + 0 + 1 = 5$, so $\\overline{Y_5}$ is active.",
    "**Active LOW outputs.** The selected output goes to 0, and the other seven stay at 1. In formulas, each output is an inverted minterm:",
    "$$\\overline{Y_n} = \\overline{E \\cdot m_n}$$",
    "**Three enable inputs.** The chip works only if all three agree:",
    "$$E = E_1 \\cdot \\overline{\\overline{E_2}} \\cdot \\overline{\\overline{E_3}}$$",
    "In words: $E_1$ (pin 6) must be 1, and $\\overline{E_2}$ (pin 4) and $\\overline{E_3}$ (pin 5) must be 0. Otherwise all outputs are 1.",
    "**What they are good for.** Two chips can form a 4-to-16 decoder. The fourth address bit goes to $E_1$ of one chip and to $\\overline{E_2}$ of the other, so only one of them works at a time. If you feed a data signal into an enable input, the chip becomes a 1-to-8 demultiplexer.",
    "**How the LEDs are connected.** An LED from the output to ground would show seven lights and one dark. Instead each LED goes from +5 V through 330 Ω *into* the output. Only the selected output pulls current, so only its LED lights:",
    "$$I = \\frac{5 - 1.9}{330} \\approx 9\\text{ mA}$$",
    "This is fine for one output at a time.",
    "**Pins.** Address: $A_0$ pin 1, $A_1$ pin 2, $A_2$ pin 3. Outputs: Y0 to Y6 are pins 15 down to 9, and Y7 is pin 7. VCC is pin 16 and GND pin 8.",
  ],
  circuitDiagram: decoder3to8IcTheoryDiagram,
};
