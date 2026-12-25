import { type TheorySection } from "@/labs/lab-content.types";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A register is a group of flip-flops with a common clock that stores one word. The 74HC273 is an 8-bit D-type flip-flop register — on each rising edge of the CLK signal, the values present on D0–D7 are captured into the internal flip-flops and simultaneously appear on Q0–Q7.",
    "All eight bits enter at the same clock edge, and all eight leave together: parallel in, parallel out (PIPO). The flip-flops of the 74HC273 are not connected to each other, so it cannot shift. A register whose flip-flops form a chain is a shift register; see the experiment with the 74HC194.",
    "The four ways of moving data through registers are: SIPO (Serial-In Parallel-Out) — serial data in, all bits out simultaneously; SISO (Serial-In Serial-Out) — data shifts through, last bit exits serially; PIPO (Parallel-In Parallel-Out) — all bits loaded at once, output simultaneously; PISO (Parallel-In Serial-Out) — all bits loaded at once, output shifted out serially.",
    "The 74HC273 has an active-low Master Reset pin (MR_bar). When pulled LOW, all Q outputs are asynchronously cleared to 0 regardless of CLK or D inputs. In this experiment MR_bar is tied HIGH to keep the register in normal operating mode. The clock input is edge-triggered (rising edge) — data is captured only at the moment the clock transitions from LOW to HIGH.",
    "Parallel registers hold data between two parts of a computer: the output port of a microprocessor, the registers of a CPU and the pipeline registers between its stages all work this way.",
  ],
};
