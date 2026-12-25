import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/03-FEE/transformer-oc-sc";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "How good is a transformer? You could load it fully and measure input and output, but for a large one this needs a huge load and wastes much energy. Two small tests give the same answer, because a transformer has only two kinds of loss.",
    "**Core loss** is caused by the changing magnetic flux in the iron. It depends on the voltage and is always there. **Copper loss** is the heat $I^2R$ in the windings. It depends on the load.",
    "**Open-circuit test.** Apply the rated voltage to the low-voltage winding and leave the other open. The flux is normal, but the current is tiny, so the wattmeter shows the core loss $W_0$ alone. The current has a part in phase with the voltage and a part that makes the flux:",
    "$$\\cos\\phi_0 = \\frac{W_0}{V_0 I_0}$$",
    "$$I_w = I_0\\cos\\phi_0, \\quad I_\\mu = I_0\\sin\\phi_0$$",
    "$$\\boxed{R_0 = \\frac{V_0}{I_w}, \\quad X_0 = \\frac{V_0}{I_\\mu}}$$",
    "**Short-circuit test.** Short the low-voltage winding and raise the voltage on the other from zero until full-load current flows. Only a few volts are needed, so there is almost no flux and the wattmeter shows the copper loss $W_{sc}$ alone:",
    "$$Z_{01} = \\frac{V_{sc}}{I_{sc}}, \\quad R_{01} = \\frac{W_{sc}}{I_{sc}^2}$$",
    "$$X_{01} = \\sqrt{Z_{01}^2 - R_{01}^2}$$",
    "**Our transformer:** 230/115 V, 230 VA. Full-load current is 1 A on the 230 V side and 2 A on the 115 V side.",
    "**From the open-circuit test,** 115 V, 0.20 A, 10.0 W:",
    "$$\\cos\\phi_0 = \\frac{10}{115 \\times 0.20} = 0.435$$",
    "$$R_0 = \\frac{115}{0.087} = 1.32\\text{ k}\\Omega$$",
    "$$X_0 = \\frac{115}{0.180} = 639\\ \\Omega$$",
    "**From the short-circuit test,** 10.0 V, 1.00 A, 8.0 W:",
    "$$Z_{01} = 10\\ \\Omega, \\quad R_{01} = 8\\ \\Omega$$",
    "$$X_{01} = \\sqrt{100 - 64} = 6\\ \\Omega$$",
    "**Efficiency at full load,** with unity power factor:",
    "$$\\boxed{\\eta = \\frac{P_{out}}{P_{out} + W_0 + W_{sc}}}$$",
    "$$\\eta = \\frac{230}{230 + 10 + 8} = 92.7\\%$$",
    "**Regulation** tells how much the output voltage falls under load. Seen from the secondary, the resistance is four times smaller, because the turns ratio is 2:",
    "$$R_{02} = \\frac{8}{2^2} = 2\\ \\Omega$$",
    "$$\\frac{I_2 R_{02}}{V_2} = \\frac{2 \\times 2}{115} = 3.48\\%$$",
  ],
  circuitDiagram,
};
