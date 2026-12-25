import { type TheorySection } from "@/labs/lab-content.types";
import { theoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/03-FEE/maximum-power-transfer";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Every real source has some resistance inside. A load therefore never gets the full voltage. Which load gets the most *power* out of such a source? A very small resistance takes a large current but hardly any voltage. A very large one gets nearly all the voltage but hardly any current. The best value must lie in between.",
    "**Power in the load.** A source $V_s$ with internal resistance $R_s$ drives",
    "$$I_L = \\frac{V_s}{R_s + R_L}$$",
    "$$P_L = I_L^2 R_L = \\frac{V_s^2 R_L}{(R_s + R_L)^2}$$",
    "**Finding the maximum.** At the top of the curve its slope is zero:",
    "$$\\frac{dP_L}{dR_L} = V_s^2\\,\\frac{(R_s + R_L) - 2R_L}{(R_s + R_L)^3} = 0$$",
    "The numerator must vanish, so $R_s - R_L = 0$:",
    "$$\\boxed{R_L = R_s}$$",
    "Put this into the power formula to get the largest possible power:",
    "$$\\boxed{P_{max} = \\frac{V_s^2}{4R_s}}$$",
    "**Values here.** $V_s = 9$ V and $R_s = 100\\ \\Omega$:",
    "$$P_{max} = \\frac{81}{400} = 202.5\\text{ mW}$$",
    "**Loads on both sides give less:**",
    "$$47\\ \\Omega:\\ 61.2\\text{ mA} \\times 2.88\\text{ V} = 176.3\\text{ mW}$$",
    "$$220\\ \\Omega:\\ 28.1\\text{ mA} \\times 6.19\\text{ V} = 174.0\\text{ mW}$$",
    "**Maximum power is not maximum efficiency.** At $R_L = R_s$ half of the power is lost inside the source, an efficiency of only 50%. That is fine for an aerial or a loudspeaker, where the signal is weak and precious. A power station does the opposite and keeps $R_s$ far below the load.",
  ],
  circuitDiagram,
};
