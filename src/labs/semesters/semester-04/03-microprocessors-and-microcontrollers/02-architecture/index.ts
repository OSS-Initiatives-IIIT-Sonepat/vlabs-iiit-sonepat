import { modelLab } from "@/labs/model/model-lab";
import { bar, box, h2, h4, on, wire, words } from "@/labs/model/mpu";
import { type DiagramNode } from "@/labs/model/types";

type State = {
  A: number;
  TMP: number | null;
  B: number;
  HL: number;
  PC: number;
  IR: number | null;
  ALU: string;
  Z: number;
  CY: number;
  P: number;
  cell: number;
};
type Micro = {
  time: string;
  say: string;
  /** Parts that work now, and the paths between them. */
  parts: string[];
  paths: string[];
  change?: Partial<State>;
};

const START: State = {
  A: 0x15,
  TMP: null,
  B: 0x27,
  HL: 0x8050,
  PC: 0x8000,
  IR: null,
  ALU: "",
  Z: 0,
  CY: 0,
  P: 0,
  cell: 0x00,
};

const fetch = (code: number, meaning: string): Micro[] => [
  {
    time: "M1 T1",
    say: "PC puts the address 8000H on the address pins. ALE marks it.",
    parts: ["regs", "high", "low", "mem", "tc"],
    paths: ["addr"],
  },
  {
    time: "M1 T2",
    say: `${bar("RD")} goes LOW, the memory answers, and PC counts up to 8001H.`,
    parts: ["regs", "tc", "mem", "low"],
    paths: ["read"],
    change: { PC: 0x8001 },
  },
  {
    time: "M1 T3",
    say: `The opcode ${h2(code)} crosses the internal bus into the instruction register.`,
    parts: ["mem", "low", "ir"],
    paths: ["read", "in", "bus-ir"],
    change: { IR: code },
  },
  {
    time: "M1 T4",
    say: `The decoder recognises ${meaning} and tells the control unit what to do.`,
    parts: ["ir", "dec", "tc"],
    paths: ["decode"],
  },
];

const PROGRAMS: Record<string, { name: string; code: string; run: Micro[] }> = {
  mvi: {
    name: "MVI A,32H",
    code: "8000H: 3EH\n8001H: 32H",
    run: [
      ...fetch(0x3e, "MVI A"),
      {
        time: "M2 T1",
        say: "PC puts the address of the second byte, 8001H, on the pins.",
        parts: ["regs", "high", "low", "mem", "tc"],
        paths: ["addr"],
      },
      {
        time: "M2 T2",
        say: `${bar("RD")} goes LOW again, and PC counts up to 8002H, the next instruction.`,
        parts: ["regs", "tc", "mem", "low"],
        paths: ["read"],
        change: { PC: 0x8002 },
      },
      {
        time: "M2 T3",
        say: "The byte 32H crosses the internal bus into the accumulator. No flag changes.",
        parts: ["mem", "low", "acc"],
        paths: ["read", "in", "bus-acc"],
        change: { A: 0x32 },
      },
    ],
  },
  add: {
    name: "ADD B",
    code: "8000H: 80H",
    run: [
      ...fetch(0x80, "ADD B").slice(0, 3),
      {
        time: "M1 T4",
        say: "The instruction is decoded, and B is copied into the temporary register.",
        parts: ["ir", "dec", "tc", "regs", "tmp"],
        paths: ["decode", "regs-bus", "bus-tmp"],
        change: { TMP: 0x27 },
      },
      {
        time: "next fetch",
        say: "The ALU adds 15H + 27H = 3CH. The sum goes to A and the flags are set, while the next opcode is already being fetched.",
        parts: ["acc", "tmp", "alu", "flags"],
        paths: ["operands", "to-flags", "alu-bus", "bus-acc"],
        change: { A: 0x3c, ALU: "15H + 27H", Z: 0, CY: 0, P: 1 },
      },
    ],
  },
  mov: {
    name: "MOV M,A",
    code: "8000H: 77H",
    run: [
      ...fetch(0x77, "MOV M,A").slice(0, 3),
      {
        time: "M1 T4",
        say: "The instruction is decoded, and A is copied into the temporary register.",
        parts: ["ir", "dec", "tc", "acc", "tmp"],
        paths: ["decode", "acc-bus", "bus-tmp"],
        change: { TMP: 0x15 },
      },
      {
        time: "M2 T1",
        say: "This time H and L give the address, 8050H. PC is not used.",
        parts: ["regs", "high", "low", "mem", "tc"],
        paths: ["addr"],
      },
      {
        time: "M2 T2",
        say: `The byte 15H is put on the data pins, and ${bar("WR")} goes LOW.`,
        parts: ["tmp", "low", "mem", "tc"],
        paths: ["tmp-bus", "out", "write"],
      },
      {
        time: "M2 T3",
        say: `${bar("WR")} goes HIGH again. At this edge the memory keeps the byte.`,
        parts: ["tmp", "low", "mem", "tc"],
        paths: ["tmp-bus", "out", "write"],
        change: { cell: 0x15 },
      },
    ],
  },
};

export const architecture8085Lab = modelLab({
  id: "8085-architecture",
  title: "Inside the 8085: Registers, ALU and Buses",
  description:
    "Run one instruction in slow motion and watch each byte move between memory, the internal bus, the registers and the ALU.",
  tags: ["8085", "architecture", "block diagram", "registers", "alu", "fetch"],
  aim: "To name the blocks inside the 8085 and to follow one instruction through them, one clock period at a time.",
  theory: [
    "A microprocessor does one simple thing over and over: it **fetches** an instruction from memory, **decodes** it, and **executes** it. To understand the chip, look at the blocks that take part.",
    "**Registers** are the fast memory inside the chip. The accumulator A takes part in nearly all arithmetic. B, C, D, E, H and L are for general use; they also work as the pairs BC, DE and HL, which hold 16-bit addresses.",
    "**PC**, the program counter, holds the address of the next byte of the program. **SP**, the stack pointer, holds the address of the top of the stack.",
    "**ALU.** The arithmetic logic unit adds, subtracts, compares and does the logic operations. One operand is A, and the other waits in the temporary register. The result goes back to A:",
    "$$\\boxed{A \\leftarrow A + \\text{operand}}$$",
    "**Flags** remember facts about the last result: S (sign), Z (zero), AC (carry out of bit 3), P (even number of ones) and CY (carry out of bit 7). Jumps such as JZ look at them.",
    "**Instruction register and decoder.** The first byte of an instruction, the opcode, goes into the instruction register. The decoder finds out what it means, and the **timing and control unit** sends out the signals in the right order.",
    "**Buses.** Inside the chip all blocks share one 8-bit bus, so only one byte can travel at a time. Outside there are 16 address lines and 8 data lines:",
    "$$2^{16} = 65\\,536 \\text{ addresses}, \\quad 1 \\text{ byte each}$$",
    "**Time is counted in T-states.** One T-state is one clock period. The opcode fetch takes four, and each further read or write takes three. For MVI A,32H:",
    "$$4 + 3 = 7 \\text{ T-states}$$",
    "$$t = \\frac{7}{3\\text{ MHz}} = 2.33\\ \\mu\\text{s}$$",
    "**A small trick.** ADD B needs only its opcode fetch, 4 T-states. The ALU adds while the *next* opcode is already on its way. This is called fetch-execute overlap.",
  ],
  tools: [
    ["8085 block diagram", "Active blocks and paths are blue"],
    ["Instruction", "MVI A,32H, ADD B or MOV M,A, placed at 8000H"],
    ["Starting values", "A = 15H, B = 27H, HL = 8050H"],
  ],
  controls: [
    {
      kind: "choice",
      id: "program",
      label: "Instruction at 8000H",
      options: Object.entries(PROGRAMS).map(([k, p]) => [k, p.name] as const),
      value: "mvi",
    },
    {
      kind: "range",
      id: "step",
      label: "Moment (0 = before the start)",
      min: 0,
      max: 7,
      step: 1,
      value: 0,
    },
  ],
  compute: (v) => {
    const program = PROGRAMS[String(v.program)];
    const done = Math.min(Number(v.step), program.run.length);
    const now = program.run[done - 1] as Micro | undefined;
    const s = program.run
      .slice(0, done)
      .reduce<State>((a, m) => ({ ...a, ...m.change }), START);
    const part = (id: string) => on(now?.parts.includes(id) ?? false);
    const path = (...ids: string[]) => ({
      tone: on(ids.some((id) => now?.paths.includes(id))),
    });
    const opt = (n: number | null) => (n === null ? "—" : h2(n));
    const nodes: DiagramNode[] = [
      {
        id: "chip",
        x: 275,
        y: 187,
        w: 530,
        h: 354,
        shape: "frame",
        label: "8085",
      },
      words("t-bus", 265, 44, 240, "internal data bus, 8 bits"),
      {
        id: "bus",
        x: 274,
        y: 62,
        w: 500,
        h: 8,
        shape: "bar",
        tone: on(
          now?.paths.some((p) => p.includes("bus") || p === "in") ?? false,
        ),
      },
      box("acc", 65, 125, 86, 44, `Accumulator\nA = ${h2(s.A)}`, part("acc")),
      box("tmp", 165, 125, 86, 44, `Temporary\n${opt(s.TMP)}`, part("tmp")),
      box("alu", 115, 215, 120, 48, `ALU\n${s.ALU}`, part("alu")),
      box(
        "flags",
        115,
        300,
        150,
        44,
        `Flags\nZ=${s.Z}  P=${s.P}  CY=${s.CY}`,
        part("flags"),
      ),
      box("ir", 270, 125, 96, 44, `Instruction\n${opt(s.IR)}`, part("ir")),
      box("dec", 270, 215, 96, 44, "Decoder", part("dec")),
      box("tc", 270, 320, 110, 48, "Timing and control", part("tc")),
      {
        id: "regs",
        x: 380,
        y: 170,
        w: 96,
        h: 134,
        shape: "box",
        label: "Registers",
        tone: part("regs"),
        rows: [
          [
            `B  ${h2(s.B)}`,
            `H  ${h2(s.HL >> 8)}`,
            `L  ${h2(s.HL)}`,
            "SP 9000H",
            `PC ${h4(s.PC)}`,
          ],
        ],
      },
      box("high", 473, 125, 66, 48, "A15–A8 buffer", part("high")),
      box("low", 473, 215, 66, 48, "AD7–AD0 buffer", part("low")),
      box(
        "mem",
        630,
        190,
        104,
        200,
        `Memory\n\n${program.code}\n\n8050H: ${h2(s.cell)}`,
        part("mem"),
      ),
    ];
    const drop = (id: string, x: number, key: string, up = "") => [
      wire(
        up && now?.paths.includes(up) ? id : "bus",
        up && now?.paths.includes(up) ? "bus" : id,
        up && now?.paths.includes(up)
          ? [
              [x, 103],
              [x, 66],
            ]
          : [
              [x, 66],
              [x, 103],
            ],
        path(key, ...(up ? [up] : [])),
      ),
    ];
    return {
      views: [
        {
          kind: "diagram",
          title: now
            ? `${program.name}, ${now.time}: ${now.say}`
            : `${program.name}, before the start`,
          width: 692,
          height: 372,
          nodes,
          edges: [
            ...drop("acc", 65, "bus-acc", "acc-bus"),
            ...drop("tmp", 165, "bus-tmp", "tmp-bus"),
            ...drop("ir", 270, "bus-ir"),
            wire(
              "regs",
              "bus",
              [
                [380, 103],
                [380, 66],
              ],
              path("regs-bus"),
            ),
            wire(
              "acc",
              "alu",
              [
                [85, 147],
                [85, 191],
              ],
              path("operands"),
            ),
            wire(
              "tmp",
              "alu",
              [
                [145, 147],
                [145, 191],
              ],
              path("operands"),
            ),
            wire(
              "alu",
              "flags",
              [
                [115, 239],
                [115, 278],
              ],
              path("to-flags"),
            ),
            wire(
              "alu",
              "bus",
              [
                [175, 215],
                [215, 215],
                [215, 66],
              ],
              path("alu-bus"),
            ),
            wire(
              "ir",
              "dec",
              [
                [270, 147],
                [270, 193],
              ],
              path("decode"),
            ),
            wire(
              "dec",
              "tc",
              [
                [270, 237],
                [270, 296],
              ],
              path("decode"),
            ),
            wire(
              "regs",
              "high",
              [
                [428, 125],
                [440, 125],
              ],
              path("addr"),
            ),
            wire(
              "regs",
              "low",
              [
                [428, 215],
                [440, 215],
              ],
              path("addr"),
            ),
            wire(
              "high",
              "mem",
              [
                [506, 125],
                [578, 125],
              ],
              { bus: true, ...path("addr") },
            ),
            // the lower pins carry the address out, then the byte in or out
            now?.paths.includes("read")
              ? wire(
                  "mem",
                  "low",
                  [
                    [578, 215],
                    [506, 215],
                  ],
                  { bus: true, tone: "active" },
                )
              : wire(
                  "low",
                  "mem",
                  [
                    [506, 215],
                    [578, 215],
                  ],
                  { bus: true, ...path("addr", "out") },
                ),
            now?.paths.includes("out")
              ? wire(
                  "bus",
                  "low",
                  [
                    [490, 66],
                    [513, 66],
                    [513, 170],
                    [480, 170],
                    [480, 191],
                  ],
                  { tone: "active" },
                )
              : wire(
                  "low",
                  "bus",
                  [
                    [480, 191],
                    [480, 170],
                    [513, 170],
                    [513, 66],
                  ],
                  path("in"),
                ),
            wire(
              "tc",
              "mem",
              [
                [325, 312],
                [605, 312],
                [605, 290],
              ],
              { label: bar("RD"), ...path("read") },
            ),
            wire(
              "tc",
              "mem",
              [
                [325, 332],
                [655, 332],
                [655, 290],
              ],
              { label: bar("WR"), ...path("write") },
            ),
          ],
        },
      ],
      readings: [
        { id: "time", label: "Moment", value: now?.time ?? "start" },
        { id: "a", label: "A", value: h2(s.A) },
        { id: "ir", label: "Instruction register", value: opt(s.IR) },
        { id: "tmp", label: "Temporary register", value: opt(s.TMP) },
        { id: "pc", label: "PC", value: h4(s.PC) },
        { id: "mem", label: "Memory 8050H", value: h2(s.cell) },
      ],
    };
  },
  steps: [
    {
      label: "Look at the blocks",
      body: "Find the accumulator, the temporary register and the ALU on the left, the instruction register and decoder in the middle, and the register array on the right.\nNothing has started yet. PC holds 8000H, the address of the first byte of the program.",
      set: { program: "mvi", step: 0 },
      expect: { pc: "8000H", a: "15H", ir: "—" },
    },
    {
      label: "Send out the address",
      body: "Move the slider to 1. PC puts 8000H on the 16 address pins. The upper half leaves through A15–A8 and the lower half through AD7–AD0.",
      set: { step: 1 },
      expect: { time: "M1 T1", pc: "8000H" },
    },
    {
      label: "Fetch the opcode",
      body: "Move on to 3. The memory has answered with 3EH, and this byte is now in the instruction register. An opcode always goes there, never into A.\nPC already points to the next byte, 8001H.",
      set: { step: 3 },
      expect: { ir: "3EH", pc: "8001H", a: "15H" },
    },
    {
      label: "Decode it",
      body: "At 4 the decoder finds out that 3EH means *move the next byte into A*. The control unit therefore plans one more memory read.",
      set: { step: 4 },
      expect: { time: "M1 T4" },
    },
    {
      label: "Read the operand",
      body: "At 7 the second byte, 32H, has arrived. The path is the same as before, but now it ends in the accumulator.\nThe instruction took $4 + 3 = 7$ T-states.",
      set: { step: 7 },
      expect: { a: "32H", pc: "8002H" },
    },
    {
      label: "Add two registers",
      body: "Choose ADD B and go to 4. Its single byte is 80H. B is copied into the temporary register, because the ALU takes its second operand from there.",
      set: { program: "add", step: 4 },
      expect: { ir: "80H", tmp: "27H", a: "15H" },
    },
    {
      label: "Let the ALU work",
      body: "At 5 the ALU adds:\n$$15H + 27H = 3CH$$\nThe sum replaces the old value of A. 3CH is 0011 1100, with four ones, so P = 1. It is not zero, so Z = 0, and nothing was carried out, so CY = 0.",
      set: { step: 5 },
      expect: { a: "3CH", time: "next fetch" },
    },
    {
      label: "Write to memory",
      body: "Choose MOV M,A and go to 5. *M* stands for the memory cell whose address is in HL. For the first time the address does not come from PC but from H and L.",
      set: { program: "mov", step: 5 },
      expect: { ir: "77H", tmp: "15H", mem: "00H" },
    },
    {
      label: "Finish the write",
      body: "At 7 the byte 15H has left through AD7–AD0, and the memory has stored it at 8050H. A still holds 15H: a move copies, it does not take away.",
      set: { step: 7 },
      expect: { mem: "15H", a: "15H", pc: "8001H" },
    },
  ],
  observations: {
    paragraphs: [
      "Each instruction begins with the same opcode fetch. What follows depends on the instruction.",
    ],
    table: {
      headers: ["Instruction", "Bytes", "Machine cycles", "T-states", "Result"],
      rows: [
        ["MVI A,32H", 2, "fetch, read", 7, "A = 32H"],
        ["ADD B", 1, "fetch", 4, "A = 3CH, P = 1"],
        ["MOV M,A", 1, "fetch, write", 7, "[8050H] = 15H"],
      ],
    },
  },
  conclusion: [
    "The 8085 consists of registers, an ALU with flags, an instruction decoder and a control unit, joined by an 8-bit internal bus. PC gives the address of each instruction byte, and the opcode decides what happens next.",
    "Every instruction is a series of small register transfers. One byte moves at a time, and the clock sets the pace.",
  ],
});
