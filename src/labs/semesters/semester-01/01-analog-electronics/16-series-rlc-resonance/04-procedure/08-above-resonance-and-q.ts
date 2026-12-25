import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "Sweep above resonance and calculate Q.",
  body: "Continue to 7 kHz, 8 kHz and 10 kHz. The circuit is now inductive and VR falls again; at 10 kHz it is about 0.42 V peak-to-peak. Switch off the generator. Plot VR against frequency and mark $f_0$, $f_1$ and $f_2$.\nCalculate Q from the curve, then from the parts, and compare:\n$$Q = \\frac{f_0}{f_2 - f_1} = \\frac{5.03}{5.89 - 4.30} = 3.16$$\n$$Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}} = 3.16$$\nAlso check that $f_0$ is the geometric mean:\n$$\\sqrt{f_1 f_2} = \\sqrt{4.30 \\times 5.89} = 5.03\\text{ kHz}$$",
  show: ["bb", "l1", "c1", "r1", "w_r_gnd", "fg", "scope"],
  highlight: "scope",
  readings: {
    fg: "10 kHz, 2 Vpp",
    scope: "VR ≈ 0.42 Vpp, I lags V",
  },
};
