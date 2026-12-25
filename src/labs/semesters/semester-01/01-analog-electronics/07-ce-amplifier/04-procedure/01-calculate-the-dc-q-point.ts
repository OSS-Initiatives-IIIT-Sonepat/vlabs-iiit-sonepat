import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Calculate the DC Q-point.",
  body: "Calculate the operating point before you build. The values are $V_{CC} = 12$ V, $R_1 = 100$ kΩ, $R_2 = 10$ kΩ, $R_C = 4.7$ kΩ and $R_E = 1$ kΩ.\n$$V_B = 12 \\times \\frac{10}{100 + 10} = 1.09\\text{ V}$$\n$$V_E = 1.09 - 0.7 = 0.39\\text{ V}$$\n$$I_E = \\frac{0.39}{1000} = 0.39\\text{ mA}$$\n$$V_{CE} = 12 - 0.39 \\times 5.7 = 9.78\\text{ V}$$\n$V_{CE}$ is far above 0.2 V, so the transistor is in the active region and can amplify.",
  show: ["bb"],
};
