import { type TheorySection } from "@/labs/lab-content.types";
import { s2DemuxAddressDecoderTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/10-demux-address-decoder";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "In a computer, many memory and I/O chips share the same data lines. If two of them answered at once, they would work against each other. So exactly one chip may be switched on at a time, and the **address** decides which. The circuit that makes this choice is the address decoder.",
    "**From demultiplexer to decoder.** A 1:2 demultiplexer sends its input I to one of two outputs:",
    "$$Y_0 = I \\cdot \\overline{S}, \\quad Y_1 = I \\cdot S$$",
    "Now tie I to 1 for good. The formulas become simpler, and only the address S is left:",
    "$$\\boxed{Y_0 = \\overline{S}, \\quad Y_1 = S}$$",
    "For S = 0 the first output is 1, for S = 1 the second. Never both, never none. Each output is the *chip select* (CS) of one device.",
    "**With more address lines** the same idea goes on. With $n$ lines you can select one of $2^n$ devices: two lines select 4, three lines select 8. Chips such as the 74HC139 (2 lines) and 74HC138 (3 lines) do this.",
    "**Active HIGH or active LOW.** In our gate circuit the selected output is 1. Most real chips have a select input that works with 0, and the outputs of the 74HC138 and 74HC139 match this: the selected one is 0, all others are 1.",
    "**What happens to input I in practice?** It becomes the enable input. The processor sets it only when the address on the lines is valid. Before that no device is selected, so nothing goes wrong while the address is still changing.",
  ],
  circuitDiagram: s2DemuxAddressDecoderTheoryDiagram,
};
