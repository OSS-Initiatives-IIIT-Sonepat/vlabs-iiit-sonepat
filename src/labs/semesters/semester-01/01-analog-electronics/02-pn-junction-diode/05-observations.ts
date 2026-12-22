import { type LabSection } from "@/labs/lab-content.types";

export const observations: LabSection = {
  id: "observations",
  type: "observation",
  title: "Observations",
  paragraphs: [
    "Record the actual readings obtained from the virtual instruments. The sample values below illustrate the expected format; they are not intended to replace the readings taken during the experiment.",
  ],
  table: {
    headers: ["Condition", "Diode Voltage V_D (V)", "Diode Current I_D (mA)"],
    rows: [
      ["Forward bias", "0.49", "0.008"],
      ["Forward bias", "0.55", "0.05"],
      ["Forward bias", "0.60", "0.25"],
      ["Forward bias", "0.61", "0.39"],
      ["Forward bias", "0.64", "0.86"],
      ["Reverse bias", "5.00", "0.0005"],
      ["Reverse bias", "10.00", "0.001"],
    ],
  },
};
