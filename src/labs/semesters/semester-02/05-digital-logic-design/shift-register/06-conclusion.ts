import { type ConclusionSection } from "@/labs/lab-content.types";

export const conclusion: ConclusionSection = {
  id: "conclusion",
  type: "conclusion",
  title: "Conclusion",
  paragraphs: [
    "The 8-bit parallel register was successfully built using the 74HC273 IC. All 8 Q output LEDs correctly reflected the D0–D7 input data on each rising CLK edge, confirming proper register operation.",
    "The edge-triggered nature of the register was verified: changing D inputs without applying a clock edge had no effect on the Q outputs. The synchronous behaviour ensures that data is only transferred at the controlled moment of the clock edge.",
    "The Master Reset function was tested by briefly pulling MR_bar LOW — all eight output LEDs immediately extinguished regardless of the data inputs, demonstrating asynchronous reset. Such a register serves as an output port or as the store between two stages of a digital system.",
  ],
};
