import { type ConclusionSection } from "@/labs/lab-content.types";

export const conclusion: ConclusionSection = {
  id: "conclusion",
  type: "conclusion",
  title: "Conclusion",
  paragraphs: [
    "Registers and counters are the fundamental building blocks of sequential digital systems. D and JK flip-flops serve as the storage elements, with registers extending them to multi-bit storage and shift operations, and counters adding combinational logic to sequence through states.",
    "Synchronous design (all flip-flops share one clock) is the dominant approach in modern digital design because it eliminates timing hazards and simplifies timing analysis. The 74HC163 synchronous counter and 74HC194 universal shift register exemplify best-practice IC design.",
    "For hands-on implementation of shift registers and counters, see the 8-bit Parallel Register lab (74HC273), the Universal Shift Register lab (74HC194) and the counter labs in Semester 2.",
  ],
};
