import { type TheorySection } from "@/labs/lab-content.types";
import { s2GrayBinaryConverterTheoryDiagram } from "@/labs/schematics/semester-02/01-digital-electronics/06-gray-binary-converter";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Count from 3 to 4 in binary, and three bits change at once: 011 becomes 100. In real hardware they never change at exactly the same moment. For an instant a wrong number such as 111 may appear. **Gray code** avoids this: from one number to the next, exactly *one* bit changes. It is used in the angle sensors of motors and in analog-to-digital converters.",
    "$$\\begin{array}{c|cc} & \\text{binary} & \\text{Gray} \\\\ \\hline 0 & 0000 & 0000 \\\\ 1 & 0001 & 0001 \\\\ 2 & 0010 & 0011 \\\\ 3 & 0011 & 0010 \\\\ 4 & 0100 & 0110 \\\\ 5 & 0101 & 0111 \\end{array}$$",
    "**Binary to Gray.** The highest bit stays. Every other Gray bit tells whether two neighbouring binary bits are different, and that is an XOR:",
    "$$\\boxed{\\begin{aligned} G_3 &= B_3 \\\\ G_2 &= B_3 \\oplus B_2 \\\\ G_1 &= B_2 \\oplus B_1 \\\\ G_0 &= B_1 \\oplus B_0 \\end{aligned}}$$",
    "**Gray to binary.** Again the highest bit stays. Each further bit needs the binary bit just found, so the gates form a chain:",
    "$$\\boxed{\\begin{aligned} B_3 &= G_3 \\\\ B_2 &= B_3 \\oplus G_2 \\\\ B_1 &= B_2 \\oplus G_1 \\\\ B_0 &= B_1 \\oplus G_0 \\end{aligned}}$$",
    "**Example, there and back.** Binary 0011:",
    "$$G_3 = 0, \\quad G_2 = 0 \\oplus 0 = 0$$",
    "$$G_1 = 0 \\oplus 1 = 1, \\quad G_0 = 1 \\oplus 1 = 0$$",
    "Gray code 0010. Now backwards:",
    "$$B_3 = 0, \\quad B_2 = 0 \\oplus 0 = 0$$",
    "$$B_1 = 0 \\oplus 1 = 1, \\quad B_0 = 1 \\oplus 0 = 1$$",
    "We are back at 0011.",
    "**Speed.** In the first converter all three gates work at the same time. In the second the signal must pass them one after another, so it is slower.",
    "Each converter needs three XOR gates, and one 74HC86 contains four.",
  ],
  circuitDiagram: s2GrayBinaryConverterTheoryDiagram,
};
