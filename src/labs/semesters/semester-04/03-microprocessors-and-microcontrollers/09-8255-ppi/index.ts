import { modelLab } from "@/labs/model/model-lab";
import { bar, bin8, box, h2, on, wire, words } from "@/labs/model/mpu";
import { type DiagramNode } from "@/labs/model/types";

type Setup = {
  mode: 0 | 1;
  pa: boolean;
  pb: boolean;
  pcu: boolean;
  pcl: boolean;
};
/** `true` stands for input, as the 1 in the control word. */
export const controlWord = (s: Setup) =>
  0x80 |
  (s.mode << 5) |
  (s.pa ? 0x10 : 0) |
  (s.pcu ? 0x08 : 0) |
  (s.pb ? 0x02 : 0) |
  (s.pcl ? 0x01 : 0);
export const bsrWord = (bit: number, set: boolean) =>
  (bit << 1) | (set ? 1 : 0);

const DIR = [
  ["out", "Output"],
  ["in", "Input"],
] as const;

export const ppi8255Lab = modelLab({
  id: "8255-ppi",
  title: "Programming the 8255 Parallel Port",
  description:
    "Choose the direction of each port, read the control word bit by bit, set single bits of port C, and try the handshake of mode 1.",
  tags: ["8255", "ppi", "control word", "bsr", "handshake", "i/o port", "8085"],
  aim: "To build control words for the 8255, to set and reset single bits of port C, and to see how port C changes in mode 1.",
  theory: [
    "A processor cannot drive lamps, keys or motors directly from its data bus, because the bus carries something else every microsecond. The **8255** gives it 24 lines that hold their state: port A, port B and port C with eight lines each.",
    "**Addresses.** The inputs A1 and A0 select what is read or written. In this experiment the chip is at 80H:",
    "$$\\begin{array}{cc|l|c} A_1 & A_0 & \\text{register} & \\text{address} \\\\ \\hline 0 & 0 & \\text{port A} & 80H \\\\ 0 & 1 & \\text{port B} & 81H \\\\ 1 & 0 & \\text{port C} & 82H \\\\ 1 & 1 & \\text{control} & 83H \\end{array}$$",
    "**The control word.** Before anything else, the program writes one byte to 83H. If D7 is 1, the byte sets the modes and the directions:",
    "$$\\begin{array}{c|l} D_7 & 1 = \\text{mode set} \\\\ D_6 D_5 & \\text{mode of group A} \\\\ D_4 & \\text{port A} \\\\ D_3 & \\text{port C, upper half} \\\\ D_2 & \\text{mode of group B} \\\\ D_1 & \\text{port B} \\\\ D_0 & \\text{port C, lower half} \\end{array}$$",
    "For the directions, **1 means input and 0 means output**. The digits look like the letters I and O.",
    "**Example.** Port A output, port B input, port C output, all in mode 0:",
    "$$\\boxed{1000\\,0010 = 82H}$$",
    "**Mode 0** is simple input and output. Outputs are latched, inputs are not.",
    "**Mode 1** adds a handshake. Some lines of port C stop being ordinary pins and report whether data has arrived or has been taken. For port A as an input, PC4 is $\\overline{STB}$, PC5 is IBF and PC3 is INTR. As an output, PC7 is $\\overline{OBF}$, PC6 is $\\overline{ACK}$ and PC3 is INTR.",
    "**Bit set/reset (BSR).** If D7 is 0, the byte changes a *single* line of port C, and the others keep their state:",
    "$$\\boxed{\\text{BSR word} = 2 \\times \\text{bit} + S}$$",
    "$S = 1$ sets the bit, and $S = 0$ resets it. To set PC5: $2 \\times 5 + 1 = 0BH$.",
  ],
  tools: [
    ["8255", "Ports at 80H, 81H and 82H, control register at 83H"],
    ["8085", "Writes with OUT, reads with IN"],
  ],
  controls: [
    {
      kind: "choice",
      id: "mode",
      label: "Mode of group A",
      options: [
        ["0", "Mode 0: simple"],
        ["1", "Mode 1: handshake"],
      ],
      value: "0",
    },
    { kind: "choice", id: "pa", label: "Port A", options: DIR, value: "out" },
    { kind: "choice", id: "pb", label: "Port B", options: DIR, value: "in" },
    {
      kind: "choice",
      id: "pcu",
      label: "Port C, upper half",
      options: DIR,
      value: "out",
    },
    {
      kind: "choice",
      id: "pcl",
      label: "Port C, lower half",
      options: DIR,
      value: "out",
    },
    {
      kind: "choice",
      id: "bsr",
      label: "Then write a BSR word",
      options: [
        ["none", "no"],
        ["set", "set one bit"],
        ["reset", "reset one bit"],
      ],
      value: "none",
    },
    {
      kind: "range",
      id: "bit",
      label: "Bit of port C",
      min: 0,
      max: 7,
      step: 1,
      value: 5,
    },
  ],
  compute: (v) => {
    const isIn = (id: string) => v[id] === "in";
    const s: Setup = {
      mode: v.mode === "1" ? 1 : 0,
      pa: isIn("pa"),
      pb: isIn("pb"),
      pcu: isIn("pcu"),
      pcl: isIn("pcl"),
    };
    const word = controlWord(s);
    const bits = bin8(word);
    const bsr = v.bsr !== "none";
    const bit = Number(v.bit);
    const bsrByte = bsrWord(bit, v.bsr === "set");
    const special: Record<number, string> = !s.mode
      ? {}
      : s.pa
        ? { 3: "INTR", 4: bar("STB"), 5: "IBF" }
        : { 3: "INTR", 6: bar("ACK"), 7: bar("OBF") };
    const ordinaryOut = (i: number) =>
      !(i in special) && !(i > 3 ? s.pcu : s.pcl);
    const works = bsr && ordinaryOut(bit);
    const fields = [
      "mode set",
      "mode A",
      "mode A",
      s.pa ? "A in" : "A out",
      s.pcu ? "CU in" : "CU out",
      "mode B",
      s.pb ? "B in" : "B out",
      s.pcl ? "CL in" : "CL out",
    ];
    const pinNode = (i: number): DiagramNode =>
      box(
        `c${i}`,
        535 - i * 38,
        262,
        36,
        30,
        ordinaryOut(i)
          ? works && bit === i && v.bsr === "set"
            ? "1"
            : "0"
          : i in special
            ? "*"
            : "in",
        works && bit === i
          ? "active"
          : i in special
            ? "amber"
            : ordinaryOut(i)
              ? "done"
              : undefined,
      );
    const port = (id: string, y: number, label: string, input: boolean) => ({
      node: box(id, 410, y, 110, 44, label, input ? undefined : "done"),
      edge: wire(
        input ? `${id}x` : id,
        input ? id : `${id}x`,
        input
          ? [
              [570, y],
              [465, y],
            ]
          : [
              [465, y],
              [570, y],
            ],
        {
          bus: true,
          label: input ? "input" : "output",
          tone: input ? undefined : "done",
        },
      ),
      outside: box(
        `${id}x`,
        610,
        y,
        80,
        44,
        s.mode && id === "pa"
          ? "device with handshake"
          : input
            ? "switches"
            : "LEDs",
      ),
    });
    const a = port("pa", 60, "Port A\n80H", s.pa);
    const b = port("pb", 120, "Port B\n81H", s.pb);
    return {
      views: [
        {
          kind: "diagram",
          title: `Control word ${h2(word)} = ${bits}`,
          width: 680,
          height: 72,
          nodes: [...bits].map((d, i) =>
            box(
              `b${i}`,
              46 + i * 84,
              36,
              80,
              60,
              `D${7 - i}\n${d}\n${fields[i]}`,
              on(d === "1"),
            ),
          ),
          edges: [],
        },
        {
          kind: "diagram",
          title: `The 8255 ${s.mode ? "with port A in mode 1" : "in mode 0"}`,
          width: 680,
          height: 315,
          nodes: [
            box("cpu", 65, 110, 100, 170, "8085"),
            {
              id: "chip",
              x: 390,
              y: 157,
              w: 348,
              h: 300,
              shape: "frame",
              label: "8255",
            },
            box(
              "ctl",
              295,
              90,
              84,
              104,
              `Control\n83H\n\n${bsr ? `${h2(word)}, then ${h2(bsrByte)}` : h2(word)}`,
              "active",
            ),
            a.node,
            b.node,
            a.outside,
            b.outside,
            words("ct", 402, 208, 200, "Port C, 82H"),
            ...Array.from({ length: 8 }, (_, i) => pinNode(i)),
            ...Array.from({ length: 8 }, (_, i) =>
              words(`n${i}`, 535 - i * 38, 236, 36, `PC${i}`),
            ),
            ...Object.entries(special).map(([i, name]) =>
              words(`s${i}`, 535 - Number(i) * 38, 288, 40, name),
            ),
          ],
          edges: [
            wire(
              "cpu",
              "ctl",
              [
                [115, 70],
                [253, 70],
              ],
              {
                bus: true,
                label: "D7–D0",
                tone: "active",
              },
            ),
            wire(
              "cpu",
              "ctl",
              [
                [115, 110],
                [253, 110],
              ],
              { label: "A1, A0 = 11" },
            ),
            wire(
              "cpu",
              "chip",
              [
                [115, 150],
                [216, 150],
              ],
              {
                label: `${bar("WR")} = 0`,
              },
            ),
            a.edge,
            b.edge,
          ],
        },
      ],
      readings: [
        { id: "word", label: "Control word", value: h2(word) },
        { id: "bsr", label: "BSR word", value: bsr ? h2(bsrByte) : "—" },
        {
          id: "pc",
          label: "Effect on port C",
          value: !bsr
            ? "all outputs are 0"
            : works
              ? `PC${bit} = ${v.bsr === "set" ? 1 : 0}`
              : `PC${bit} is no free output`,
        },
      ],
    };
  },
  steps: [
    {
      label: "A common setup",
      body: "Port A drives LEDs, port B reads switches, and port C is an output. The control word is 1000 0010:\n`MVI A,82H`\n`OUT 83H`\nWriting a mode word also clears all outputs.",
      expect: { word: "82H", pc: "all outputs are 0" },
    },
    {
      label: "Everything as output",
      body: "Make port B an output. D1 becomes 0, and the word is 80H. This is the control word for a panel of lamps or a stepper motor.",
      set: { pb: "out" },
      expect: { word: "80H" },
    },
    {
      label: "Everything as input",
      body: "Make all four parts inputs. The word is 1001 1011, or 9BH. This is also the state after a reset, because inputs cannot damage anything.",
      set: { pa: "in", pb: "in", pcu: "in", pcl: "in" },
      expect: { word: "9BH" },
    },
    {
      label: "Set one bit",
      body: "Go back to 82H and set bit 5 of port C with a BSR word:\n$$2 \\times 5 + 1 = 11 = 0BH$$\nOnly PC5 becomes 1. The word goes to 83H too, not to the address of port C.",
      set: { pa: "out", pcu: "out", pcl: "out", bsr: "set", bit: 5 },
      expect: { word: "82H", bsr: "0BH", pc: "PC5 = 1" },
    },
    {
      label: "Reset the bit",
      body: "Choose *reset one bit*. The word is $2 \\times 5 + 0 = 0AH$. Setting and resetting a bit in a loop gives a square wave on one line.",
      set: { bsr: "reset" },
      expect: { bsr: "0AH", pc: "PC5 = 0" },
    },
    {
      label: "A handshake for port A",
      body: "Choose mode 1, make port A an input, and switch BSR off. The word is 1011 0010, or B2H.\nPC4, PC5 and PC3 are now marked with a star. The device pulls $\\overline{STB}$ LOW to deliver a byte, IBF tells it that the byte is still waiting, and INTR calls the processor.",
      set: { mode: "1", pa: "in", bsr: "none" },
      expect: { word: "B2H" },
    },
    {
      label: "The handshake for output",
      body: "Make port A an output in mode 1. The word is A2H. Now other lines are taken: $\\overline{OBF}$ at PC7 says that a byte is ready, and the device answers with $\\overline{ACK}$ at PC6.",
      set: { pa: "out" },
      expect: { word: "A2H" },
    },
  ],
  observations: {
    paragraphs: ["Group B is in mode 0 in all rows."],
    table: {
      headers: ["Port A", "Port B", "Port C", "Mode of A", "Control word"],
      rows: [
        ["output", "output", "output", 0, "80H"],
        ["output", "input", "output", 0, "82H"],
        ["input", "output", "output", 0, "90H"],
        ["input", "input", "input", 0, "9BH"],
        ["input", "input", "output", 1, "B2H"],
        ["output", "input", "output", 1, "A2H"],
      ],
    },
  },
  conclusion: [
    "One control word sets the direction and the mode of all 24 lines. A 1 means input and a 0 means output. A byte with D7 = 0 sets or resets one line of port C without changing the others.",
    "In mode 1 three lines of port C serve port A as a handshake, so that a slow device and a fast processor can work together.",
  ],
});
