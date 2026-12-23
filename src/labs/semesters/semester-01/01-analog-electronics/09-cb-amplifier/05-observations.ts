import { type ObservationSection } from "@/labs/lab-content.types";

export const observations: ObservationSection = {
  id: "observations",
  type: "observation",
  title: "Observations",
  paragraphs: [
    "Transistor: BC547 NPN, base grounded. $V_{CC} = 9\\,\\text{V}$, $V_{EE}$ varied. $R_E = 1\\,\\text{k}\\Omega$, $R_C = 4.7\\,\\text{k}\\Omega$. $I_C$ is kept below 1.5 mA so the collector stays reverse-biased ($V_{CB} > 0$).",
    "Measured $\\alpha = I_C / I_E \\approx 0.995$ (theoretical: $\\alpha = \\beta/(1+\\beta) = 200/201 \\approx 0.995$). Output characteristics are very flat for $V_{CB} > 0.5\\,\\text{V}$, confirming high output impedance.",
  ],
  table: {
    headers: [
      "$V_{EB}$ (V)",
      "$I_E$ (mA)",
      "$I_C$ (mA)",
      "$\\alpha = I_C/I_E$",
    ],
    rows: [
      [0.57, "0.04", "0.04", "—"],
      [0.59, "0.11", "0.11", "—"],
      [0.62, "0.262", "0.261", "0.996"],
      [0.64, "0.505", "0.503", "0.996"],
      [0.65, "1.045", "1.041", "0.996"],
      [0.66, "1.466", "1.459", "0.995"],
    ],
  },
};
