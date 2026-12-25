import { type TheorySection } from "@/labs/lab-content.types";
import { s2Encoder4to2TheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/11-encoder-4to2";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A keypad has many keys, but we do not want a separate wire to the processor for each. An **encoder** solves this: it takes many input lines and gives the *number* of the active one in binary. Four inputs need only two output lines.",
    "$$\\begin{array}{c|cc} \\text{active input} & A & B \\\\ \\hline I_0 & 0 & 0 \\\\ I_1 & 0 & 1 \\\\ I_2 & 1 & 0 \\\\ I_3 & 1 & 1 \\end{array}$$",
    "**The simple encoder.** A is 1 for inputs 2 and 3, and B is 1 for inputs 1 and 3. Two OR gates are enough:",
    "$$A = I_2 + I_3, \\quad B = I_1 + I_3$$",
    "**Its weakness.** Press keys 1 and 2 together. Then A = 1 and B = 1, and the encoder reports 3, a key nobody touched.",
    "**The priority encoder.** We give the inputs a rank: 3 is the most important, 0 the least. If several are active, only the highest counts. So $I_1$ may set B only while $I_2$ is off:",
    "$$\\boxed{\\begin{aligned} A &= I_3 + I_2 \\\\ B &= I_3 + I_1\\,\\overline{I_2} \\end{aligned}}$$",
    "**Try keys 1 and 2 again:**",
    "$$A = 0 + 1 = 1$$",
    "$$B = 0 + 1 \\cdot \\overline{1} = 0$$",
    "The result is 10, the number of the higher input. Correct.",
    '**One question is left.** The output 00 can mean "input 0" or "no input at all". Larger encoders have an extra output for this, the valid flag:',
    "$$V = I_0 + I_1 + I_2 + I_3$$",
    "Gates used: two OR (74HC32), one NOT (74HC04) and one AND (74HC08). Priority encoders are found in keyboards and in the interrupt controllers of processors.",
  ],
  circuitDiagram: s2Encoder4to2TheoryDiagram,
};
