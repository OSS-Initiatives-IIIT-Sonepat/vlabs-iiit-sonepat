import { benchLab } from "@/labs/experiments/bench-lab";
import {
  chip,
  inputTo,
  resistor,
  sevenSegment,
  wire,
} from "@/labs/experiments/bench-parts";
import { box, gnd, input, line, link, sym, text } from "@/labs/schematics/draw";

const SEGMENTS = ["a", "b", "c", "d", "e", "f", "g"];
/** Each resistor, where it goes, and the end that meets the display. */
const RESISTORS: Record<string, [hole: string, outer: string]> = {
  g: ["b41", "p1"],
  f: ["c42", "p1"],
  a: ["b47", "p2"],
  b: ["c48", "p2"],
  e: ["i41", "p1"],
  d: ["h42", "p1"],
  c: ["i47", "p2"],
};
const INPUTS = ["a", "b", "c", "d", "lt", "bl", "le"];

export const sevenSegmentDisplayLab = benchLab({
  id: "seven-segment-display",
  title: "Seven Segment Display Interface",
  description:
    "Turn a 4-bit BCD number into a digit: a CD4511 decoder drives a common-cathode 7-segment display, with lamp test, blanking and a latch.",
  tags: [
    "seven segment",
    "display",
    "decoder",
    "bcd",
    "cd4511",
    "current limiting",
  ],
  aim: "To show the digits 0 to 9 on a 7-segment display with a BCD decoder, and to use its lamp test, blanking and latch inputs.",
  theory: [
    "A 7-segment display is seven LEDs in the shape of an 8. The segments are named a to g: a is the top bar, then b, c, d, e and f go round clockwise, and g is the middle bar.",
    "In a **common-cathode** display all the cathodes are joined and go to ground. A segment lights when its pin is HIGH. In a common-anode display it is the other way round.",
    "Every segment is an LED, so every segment needs its own resistor. A red LED drops about 2 V:",
    "$$I = \\frac{5\\text{ V} - 2\\text{ V}}{330\\;\\Omega} \\approx 9\\text{ mA}$$",
    "One resistor in the common line would not do. The current would be shared by the segments that are on, so a 1 would be bright and an 8 dim.",
    "**BCD** writes one decimal digit with four bits, D C B A, worth 8, 4, 2 and 1:",
    "$$\\boxed{\\text{digit} = 8D + 4C + 2B + A}$$",
    "The **CD4511** turns these four bits into the seven segment signals. For example, 2 is 0010, and the segments a, b, d, e and g must be on.",
    "It has three control inputs. **LT** (lamp test) at 0 lights all segments, to find a broken one. **BL** (blanking) at 0 turns all of them off. **LE** (latch enable) at 0 lets the digit follow the inputs; at 1 the chip keeps the digit it has.",
    "The codes 1010 to 1111 are not digits. The CD4511 shows nothing for them.",
  ],
  apparatus: [
    ["CD4511", "BCD to 7-segment latch, decoder and driver. Quantity: 1"],
    ["7-segment display", "Common cathode, red, 10 pins. Quantity: 1"],
    ["Resistors", "330 Ω, one for each segment. Quantity: 7"],
    ["Input switches", "Seven: D, C, B, A, LT, BL and LE"],
    ["DC power supply", "+5 V. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  drawing: {
    width: 620,
    height: 300,
    caption: "BCD in, one 330 Ω resistor for each segment",
    undrawn: ["psu"],
    elements: [
      ...INPUTS.flatMap((name, i) => [
        input(name, 100, 100 + 20 * i),
        line(100, 100 + 20 * i, 165, 100 + 20 * i),
      ]),
      box(
        "dec",
        230,
        160,
        90,
        "CD4511",
        INPUTS.map((n) => n.toUpperCase()),
        SEGMENTS.map((s) => `${s.toUpperCase()}_SEG`),
      ),
      text(345, 80, "7 × 330 Ω"),
      ...SEGMENTS.flatMap((s, i) => {
        const y = 100 + 20 * i;
        const resistorAt = sym("resistor", `r_${s}`, 345, y, 0, "");
        return [
          line(295, y, 315, y),
          resistorAt,
          line(375, y, 425, y),
        ];
      }),
      box(
        "ssd",
        490,
        160,
        90,
        "Display",
        SEGMENTS.map((s) => s.toUpperCase()),
        ["", "", "", "", "", "", "COM1"],
      ),
      link("w_com", 555, 220, 575, 220, 575, 245),
      gnd(575, 245),
    ],
  },
  steps: [
    {
      label: "Place the decoder and its inputs.",
      body: "Put the CD4511 across the centre gap in columns 16 to 23. Bring the four BCD bits D, C, B, A and the three control inputs LT, BL and LE to it. Its supply goes to the rails.\nSet LT and BL to 1, so they do nothing, and LE to 0, so the chip follows its inputs.",
      add: [
        chip("dec", "bcd-7seg", 16),
        ...inputTo("d", 2, ["dec:D"], "red"),
        ...inputTo("c", 4, ["dec:C"], "orange"),
        ...inputTo("b", 6, ["dec:B"], "yellow"),
        ...inputTo("a", 8, ["dec:A"], "green"),
        ...inputTo("lt", 10, ["dec:LT"], "white"),
        ...inputTo("bl", 12, ["dec:BL"], "blue"),
        ...inputTo("le", 14, ["dec:LE"], "purple"),
      ],
      inputs: { d: 0, c: 0, b: 0, a: 0, lt: 1, bl: 1, le: 0 },
      highlight: "dec",
      title: "The CD4511 and Its Inputs",
      caption: "Four data bits, three control inputs",
    },
    {
      label: "Place the display.",
      body: "Put the display across the centre gap in columns 44 to 48. The two middle pins, one above and one below, are the common cathode. They are joined inside, so one jumper to ground is enough.",
      add: [
        sevenSegment("ssd", 44),
        wire("w_com", "ssd:COM1", "b-46", "black"),
      ],
      highlight: "ssd",
      title: "Common Cathode to Ground",
      caption: "A segment lights when its pin is HIGH",
    },
    {
      label: "Give every segment a resistor.",
      body: "Put seven 330 Ω resistors beside the display, one end of each on a segment pin. Then run a jumper from each segment output of the CD4511 to the other end of its resistor.\nThe inputs are 0000, so the display shows **0**: every segment is on but g.",
      add: SEGMENTS.flatMap((s) => {
        const [hole, outer] = RESISTORS[s];
        return [
          resistor(`r_${s}`, 330, hole),
          wire(
            `w_${s}_seg`,
            `dec:${s.toUpperCase()}_SEG`,
            `r_${s}.${outer}`,
            "green",
          ),
        ];
      }),
      highlight: "r_a",
      title: "Input 0000",
      caption: "The digit 0: a b c d e f",
      lit: "a b c d e f",
    },
    {
      label: "Show a 2.",
      body: "Set B to 1. The input is 0010:\n$$8 \\cdot 0 + 4 \\cdot 0 + 2 \\cdot 1 + 0 = 2$$\nThe segments a, b, d, e and g are on.",
      inputs: { b: 1 },
      highlight: "ssd",
      title: "Input 0010",
      caption: "The digit 2: a b d e g",
      lit: "a b d e g",
    },
    {
      label: "Show a 5.",
      body: "Set the input to 0101, which is 4 + 1 = 5. Then go through the other digits yourself with the switches and compare each with the table under Observations.",
      inputs: { c: 1, b: 0, a: 1 },
      highlight: "ssd",
      title: "Input 0101",
      caption: "The digit 5: a c d f g",
      lit: "a c d f g",
    },
    {
      label: "Show a 9.",
      body: "Set the input to 1001, which is 8 + 1 = 9. The CD4511 draws its 9 without the bottom bar, and its 6 without the top bar. Other decoders add these bars.",
      inputs: { d: 1, c: 0 },
      highlight: "ssd",
      title: "Input 1001",
      caption: "The digit 9: a b c f g",
      lit: "a b c f g",
    },
    {
      label: "Give it a code that is no digit.",
      body: "Set the input to 1010. That is ten, and one digit can only show 0 to 9. The CD4511 turns the whole display off.",
      inputs: { b: 1, a: 0 },
      highlight: "ssd",
      title: "Input 1010",
      caption: "Not a BCD digit: the display is dark",
      lit: "",
    },
    {
      label: "Test the lamps.",
      body: "Set LT to 0. All seven segments light, whatever the input is. A segment that stays dark now is broken, or its wire is loose.",
      inputs: { lt: 0 },
      highlight: "ssd",
      title: "Lamp Test: LT = 0",
      caption: "All seven segments are on",
      lit: "a b c d e f g",
    },
    {
      label: "Blank the display.",
      body: "Set LT back to 1, the input to 0011, and BL to 0. The input is a good 3, but the display stays dark. Clocks use this to hide a zero in front, and to dim the display by switching BL quickly.",
      inputs: { lt: 1, d: 0, b: 1, a: 1, bl: 0 },
      highlight: "ssd",
      title: "Blanking: BL = 0",
      caption: "Input 0011, but the display is dark",
      lit: "",
    },
    {
      label: "Take the blanking away.",
      body: "Set BL to 1. The 3 appears at once.",
      inputs: { bl: 1 },
      highlight: "ssd",
      title: "Input 0011",
      caption: "The digit 3: a b c d g",
      lit: "a b c d g",
    },
    {
      label: "Hold the digit.",
      body: "Set LE to 1. Nothing seems to happen: the 3 stays. But the chip now holds it and no longer looks at the inputs.",
      inputs: { le: 1 },
      highlight: "ssd",
      title: "Latched: LE = 1",
      caption: "The 3 is held",
      lit: "a b c d g",
    },
    {
      label: "Change the input behind its back.",
      body: "Set the input to 0111, which is 7. The display still shows 3. So a computer can send a digit over four shared lines and then use the same lines for something else.",
      inputs: { c: 1 },
      highlight: "ssd",
      title: "Input 0111, Still Latched",
      caption: "The display keeps showing 3",
      lit: "a b c d g",
    },
    {
      label: "Let it follow again.",
      body: "Set LE back to 0. The display changes to 7.",
      inputs: { le: 0 },
      highlight: "ssd",
      title: "Input 0111, LE = 0",
      caption: "The digit 7: a b c",
      lit: "a b c",
    },
  ],
  observations: {
    paragraphs: ["LT = 1, BL = 1 and LE = 0. 1 means that the segment is on."],
    table: {
      headers: ["Digit", "D C B A", "a", "b", "c", "d", "e", "f", "g"],
      rows: [
        [0, "0000", 1, 1, 1, 1, 1, 1, 0],
        [1, "0001", 0, 1, 1, 0, 0, 0, 0],
        [2, "0010", 1, 1, 0, 1, 1, 0, 1],
        [3, "0011", 1, 1, 1, 1, 0, 0, 1],
        [4, "0100", 0, 1, 1, 0, 0, 1, 1],
        [5, "0101", 1, 0, 1, 1, 0, 1, 1],
        [6, "0110", 0, 0, 1, 1, 1, 1, 1],
        [7, "0111", 1, 1, 1, 0, 0, 0, 0],
        [8, "1000", 1, 1, 1, 1, 1, 1, 1],
        [9, "1001", 1, 1, 1, 0, 0, 1, 1],
      ],
    },
  },
  conclusion: [
    "The CD4511 turned a 4-bit BCD number into the right pattern of segments for all ten digits, and stayed dark for codes that are not digits.",
    "LT lights everything, BL turns everything off, and LE holds a digit while the inputs change. Displays with several digits use BL and LE to share one set of data lines.",
  ],
});
