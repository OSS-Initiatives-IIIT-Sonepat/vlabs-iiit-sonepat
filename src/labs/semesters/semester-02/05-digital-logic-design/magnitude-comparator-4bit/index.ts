import { benchLab } from "@/labs/experiments/bench-lab";
import { chip, inputTo, lampOn, wire } from "@/labs/experiments/bench-parts";
import {
  box,
  flag,
  gnd,
  input,
  lampAt,
  line,
  link,
} from "@/labs/schematics/draw";

const BITS = ["a3", "b3", "a2", "b2", "a1", "b1", "a0", "b0"];

export const magnitudeComparator4BitLab = benchLab({
  id: "magnitude-comparator-4bit",
  title: "4-bit Magnitude Comparator using 74HC85",
  description:
    "Compare two 4-bit numbers with one IC, and use its cascade inputs, through which larger numbers are compared.",
  tags: [
    "comparator",
    "74hc85",
    "magnitude",
    "cascading",
    "combinational logic",
  ],
  aim: "To compare two 4-bit binary numbers with the 74HC85 and to study the use of its cascade inputs.",
  theory: [
    "A magnitude comparator has three outputs: A > B, A = B and A < B. Exactly one of them is 1.",
    "Two numbers are compared from the most significant bit. The first pair of bits that differ decides the result, and all lower bits do not matter. With $x_i = \\overline{A_i \\oplus B_i}$, which is 1 when two bits are equal: $$(A > B) = A_3\\overline{B_3} + x_3A_2\\overline{B_2} + x_3x_2A_1\\overline{B_1} + x_3x_2x_1A_0\\overline{B_0}$$ $$(A = B) = x_3x_2x_1x_0$$",
    "If all four pairs are equal, the 74HC85 passes on the state of its cascade inputs IGT, IEQ and ILT. In a comparator for 8-bit numbers these come from the outputs of a second 74HC85, which compares the four lower bits.",
    "When only one IC is used, IEQ is tied to 1 and IGT and ILT to 0. Equal numbers then give A = B.",
  ],
  apparatus: [
    ["74HC85", "4-bit magnitude comparator. Quantity: 1"],
    ["LEDs with 330 Ω resistors", "Quantity: 3"],
    ["Input switches", "Eight"],
    ["DC power supply", "+5 V. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  drawing: {
    width: 460,
    height: 360,
    caption: "One 74HC85: IEQ = 1, IGT = ILT = 0",
    undrawn: ["psu"],
    elements: [
      box(
        "cmp",
        190,
        180,
        80,
        "74HC85",
        [...BITS.map((b) => b.toUpperCase()), "IEQ", "IGT", "ILT"],
        ["", "", "OGT", "", "", "OEQ", "", "", "OLT"],
      ),
      ...BITS.flatMap((b, i) => [
        input(b, 90, 80 + 20 * i),
        line(90, 80 + 20 * i, 130, 80 + 20 * i),
      ]),
      flag("psu", 40, 250, "+5 V"),
      link("w_ieq", 40, 250, 40, 260, 70, 260, 70, 240, 130, 240),
      link("w_igt", 130, 260, 100, 260, 100, 300),
      link("w_ilt", 130, 280, 100, 280),
      gnd(100, 300),
      ...["gt", "eq", "lt"].flatMap((o, i) => [
        line(250, 120 + 60 * i, 290, 120 + 60 * i),
        ...lampAt(o, 290, 120 + 60 * i, ["A > B", "A = B", "A < B"][i]),
      ]),
    ],
    swaps: [
      link("w_ieq0", 130, 240, 100, 240, 100, 260),
      link("w_ilt1", 40, 250, 40, 280, 130, 280),
    ],
  },
  steps: [
    {
      label: "Place the comparator and the lamps.",
      body: "Put the 74HC85 in columns 16 to 23. Connect OGT, OEQ and OLT to three lamps. Tie IEQ to +5 V and IGT and ILT to ground.",
      add: [
        chip("cmp", "comparator-4bit", 16),
        ...lampOn("gt", "cmp:OGT", 28, "red"),
        ...lampOn("eq", "cmp:OEQ", 34, "yellow"),
        ...lampOn("lt", "cmp:OLT", 40, "green"),
        wire("w_ieq", "+21", "cmp:IEQ", "red"),
        wire("w_igt", "-19", "cmp:IGT", "black"),
        wire("w_ilt", "-22", "cmp:ILT", "black"),
      ],
      highlight: "cmp",
      title: "74HC85 with Three Lamps",
      caption: "Cascade inputs set for a single IC",
    },
    {
      label: "Connect the two numbers.",
      body: "Connect the switches A3 to A0 and B3 to B0. With all of them at 0 the numbers are equal, and the lamp A = B is on.",
      add: [
        ...inputTo("b0", 2, ["cmp:B0"], "blue"),
        ...inputTo("b1", 3, ["cmp:B1"], "blue"),
        ...inputTo("b2", 4, ["cmp:B2"], "blue"),
        ...inputTo("b3", 5, ["cmp:B3"], "blue"),
        ...inputTo("a0", 7, ["cmp:A0"], "red"),
        ...inputTo("a1", 8, ["cmp:A1"], "red"),
        ...inputTo("a2", 9, ["cmp:A2"], "red"),
        ...inputTo("a3", 10, ["cmp:A3"], "red"),
      ],
      inputs: { a3: 0, a2: 0, a1: 0, a0: 0, b3: 0, b2: 0, b1: 0, b0: 0 },
      title: "A = 0000, B = 0000",
      caption: "A = B",
      lit: "eq",
    },
    {
      label: "Make A larger.",
      body: "Set A = 1010 (10) and B = 1001 (9). The two highest pairs are equal. A1 = 1 and B1 = 0 decide: A > B.",
      inputs: { a3: 1, a1: 1, b3: 1, b0: 1 },
      title: "A = 1010, B = 1001",
      caption: "10 > 9: decided by bit 1",
      lit: "gt",
    },
    {
      label: "Make B larger.",
      body: "Set A = 0111 (7) and B = 1000 (8). A has more ones, but B3 = 1 and A3 = 0 decide at once: A < B.",
      inputs: { a3: 0, a2: 1, a1: 1, a0: 1, b3: 1, b0: 0 },
      title: "A = 0111, B = 1000",
      caption: "7 < 8: decided by bit 3",
      lit: "lt",
    },
    {
      label: "Make the numbers equal.",
      body: "Set A = B = 1010. The lamp A = B is on.",
      inputs: { a3: 1, a2: 0, a1: 1, a0: 0, b3: 1, b1: 1 },
      title: "A = 1010, B = 1010",
      caption: "10 = 10",
      lit: "eq",
    },
    {
      label: "Use the cascade inputs.",
      body: "Now act as if a second 74HC85 had found the lower four bits of A to be smaller: tie IEQ to ground and ILT to +5 V. The numbers are still 1010 and 1010, but the lamp changes to A < B. This is how 8-bit numbers are compared.",
      drop: ["w_ieq", "w_ilt"],
      add: [
        wire("w_ieq0", "-20", "cmp:IEQ", "black"),
        wire("w_ilt1", "+22", "cmp:ILT", "red"),
      ],
      highlight: "w_ilt1",
      title: "ILT = 1, IEQ = 0",
      caption: "Upper bits equal: the lower comparator decides",
      lit: "lt",
    },
    {
      label: "Let the upper bits differ again.",
      body: "Set A = 1011. Now A > B lights, although ILT is still 1. The cascade inputs count only when all four pairs are equal.",
      inputs: { a0: 1 },
      title: "A = 1011, B = 1010, ILT = 1",
      caption: "A > B: the upper bits have priority",
      lit: "gt",
    },
  ],
  observations: {
    paragraphs: ["Exactly one lamp was on in every row."],
    table: {
      headers: ["A", "B", "Cascade input at 1", "Lamp on"],
      rows: [
        ["0000", "0000", "IEQ", "A = B"],
        ["1010", "1001", "IEQ", "A > B"],
        ["0111", "1000", "IEQ", "A < B"],
        ["1010", "1010", "IEQ", "A = B"],
        ["1010", "1010", "ILT", "A < B"],
        ["1011", "1010", "ILT", "A > B"],
      ],
    },
  },
  conclusion: [
    "The 74HC85 compared two 4-bit numbers correctly. The highest pair of bits that differed decided the result.",
    "For equal numbers the result came from the cascade inputs. Two ICs connected through them compare 8-bit numbers, three ICs 12-bit numbers.",
  ],
});
