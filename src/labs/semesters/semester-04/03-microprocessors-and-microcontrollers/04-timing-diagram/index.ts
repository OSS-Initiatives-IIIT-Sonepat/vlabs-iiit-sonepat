import { modelLab } from "@/labs/model/model-lab";
import { bar } from "@/labs/model/mpu";
import { type Signal } from "@/labs/model/types";

type Cycle = {
  name: string;
  states: number;
  io: 0 | 1;
  s1: 0 | 1;
  s0: 0 | 1;
  write: boolean;
  high: string;
  low: string;
  data: string;
};
const CYCLES: Record<string, Cycle> = {
  fetch: {
    name: "Opcode fetch",
    states: 4,
    io: 0,
    s1: 1,
    s0: 1,
    write: false,
    high: "20H",
    low: "00H",
    data: "opcode 7EH",
  },
  read: {
    name: "Memory read",
    states: 3,
    io: 0,
    s1: 1,
    s0: 0,
    write: false,
    high: "20H",
    low: "50H",
    data: "data 41H",
  },
  write: {
    name: "Memory write",
    states: 3,
    io: 0,
    s1: 0,
    s0: 1,
    write: true,
    high: "20H",
    low: "50H",
    data: "data 41H",
  },
  ior: {
    name: "I/O read",
    states: 3,
    io: 1,
    s1: 1,
    s0: 0,
    write: false,
    high: "05H",
    low: "05H",
    data: "data 7FH",
  },
  iow: {
    name: "I/O write",
    states: 3,
    io: 1,
    s1: 0,
    s0: 1,
    write: true,
    high: "05H",
    low: "05H",
    data: "data 7FH",
  },
};

export const timingDiagram8085Lab = modelLab({
  id: "8085-timing-diagram",
  title: "Timing Diagrams of the 8085 Machine Cycles",
  description:
    "Draw the bus signals of the opcode fetch, memory and I/O cycles, insert wait states, and calculate how fast the memory must be.",
  tags: [
    "8085",
    "timing diagram",
    "machine cycle",
    "t-state",
    "wait state",
    "access time",
  ],
  aim: "To read the timing diagrams of the five common machine cycles of the 8085, and to find the access time that a memory chip may have.",
  theory: [
    "An instruction is made of **machine cycles**, and a machine cycle is made of **T-states**. One T-state is one period of the clock:",
    "$$\\boxed{T = \\frac{1}{f_{clk}}}$$",
    "The crystal at pins 1 and 2 runs at twice this frequency. A 6 MHz crystal gives a 3 MHz clock, and $T = 333$ ns.",
    "**Which cycle is it?** Three status pins tell it from the beginning of T1:",
    "$$\\begin{array}{l|ccc} & IO/\\overline{M} & S_1 & S_0 \\\\ \\hline \\text{opcode fetch} & 0 & 1 & 1 \\\\ \\text{memory read} & 0 & 1 & 0 \\\\ \\text{memory write} & 0 & 0 & 1 \\\\ \\text{I/O read} & 1 & 1 & 0 \\\\ \\text{I/O write} & 1 & 0 & 1 \\end{array}$$",
    "**T1:** the address goes out, and ALE marks its lower half.",
    "**T2:** $\\overline{RD}$ or $\\overline{WR}$ goes LOW. The processor also looks at the READY pin.",
    "**T3:** when reading, the processor takes the byte just before $\\overline{RD}$ goes HIGH. When writing, the memory stores the byte as $\\overline{WR}$ goes HIGH.",
    "**T4** exists only in the opcode fetch. The bus rests while the opcode is decoded. A few instructions need six T-states here.",
    "**Wait states.** If a memory chip is too slow, it holds READY LOW. The processor then inserts states $T_W$ between T2 and T3 until READY is HIGH again. Everything on the bus stands still.",
    "**How fast must the memory be?** The data sheet of the 8085A gives the time from a valid address to valid data, with $N$ wait states:",
    "$$\\boxed{t_{AD} = (2.5 + N)\\,T - 225\\text{ ns}}$$",
    "At 3 MHz without wait states:",
    "$$t_{AD} = 2.5 \\times 333.3 - 225 = 608\\text{ ns}$$",
    "The latch and the address decoder also need some of this time, so the memory chip itself must be a little faster.",
    "**I/O cycles** have only an 8-bit port number. The 8085 puts it on both halves of the address bus.",
  ],
  tools: [
    ["8085A", "Clock 1 to 3 MHz"],
    ["Timing diagram", "Built from the rules of the data sheet"],
    ["READY", "Held LOW for 0 to 3 clock periods"],
  ],
  controls: [
    {
      kind: "choice",
      id: "cycle",
      label: "Machine cycle",
      options: Object.entries(CYCLES).map(([k, c]) => [k, c.name] as const),
      value: "fetch",
    },
    {
      kind: "range",
      id: "wait",
      label: "Wait states",
      min: 0,
      max: 3,
      step: 1,
      value: 0,
    },
    {
      kind: "range",
      id: "clock",
      label: "Clock frequency",
      min: 1,
      max: 3,
      step: 0.5,
      unit: "MHz",
      value: 3,
    },
  ],
  compute: (v) => {
    const c = CYCLES[String(v.cycle)];
    const N = Number(v.wait);
    const T = 1000 / Number(v.clock);
    const columns = [
      "T1",
      "T2",
      ...Array.from({ length: N }, () => "Tw"),
      "T3",
      ...(c.states === 4 ? ["T4"] : []),
    ];
    const n = columns.length;
    // T3 begins here
    const t3 = 2 + N;
    const strobe = (name: string, used: boolean): Signal => ({
      name,
      low: true,
      tone: used ? "active" : undefined,
      levels: used
        ? [
            [0, 1],
            [1.05, 0],
            [t3 + 0.5, 1],
          ]
        : [[0, 1]],
    });
    const signals: Signal[] = [
      {
        name: "CLK",
        levels: [
          [0, 0],
          ...columns.flatMap(
            (_, i) =>
              [
                [i + 0.5, 1],
                [i + 1, 0],
              ] as [number, 0 | 1][],
          ),
        ].slice(0, 2 * n) as [number, 0 | 1][],
      },
      {
        name: "ALE",
        levels: [
          [0, 1],
          [0.5, 0],
        ],
      },
      {
        name: "A15–A8",
        bus: [
          { from: 0.05, to: t3 + 1, label: c.high },
          ...(c.states === 4
            ? [{ from: t3 + 1, to: n, label: "not specified" }]
            : []),
        ],
      },
      {
        name: "AD7–AD0",
        bus: c.write
          ? [
              { from: 0.05, to: 1.05, label: `address ${c.low}` },
              { from: 1.05, to: t3 + 0.95, label: c.data },
            ]
          : [
              { from: 0.05, to: 1.05, label: `address ${c.low}` },
              { from: t3 - 0.25, to: t3 + 0.6, label: c.data },
            ],
      },
      strobe("RD", !c.write),
      strobe("WR", c.write),
      {
        name: `IO/${bar("M")}`,
        levels: [[0, c.io]],
      },
      { name: "S1", levels: [[0, c.s1]] },
      { name: "S0", levels: [[0, c.s0]] },
      {
        name: "READY",
        tone: N ? "active" : undefined,
        levels: N
          ? [
              [0, 1],
              [1.1, 0],
              [1.1 + N, 1],
            ]
          : [[0, 1]],
      },
    ];
    const states = c.states + N;
    return {
      views: [
        {
          kind: "timing",
          title: `${c.name}${N ? ` with ${N} wait state${N > 1 ? "s" : ""}` : ""}`,
          columns,
          signals,
        },
      ],
      readings: [
        { id: "states", label: "T-states", value: states },
        { id: "period", label: "One T-state", value: T, unit: "ns", digits: 0 },
        {
          id: "time",
          label: "Machine cycle",
          value: (states * T) / 1000,
          unit: "µs",
          digits: 2,
        },
        {
          id: "status",
          label: `IO/${bar("M")}, S1, S0`,
          value: `${c.io}, ${c.s1}, ${c.s0}`,
        },
        c.write
          ? {
              id: "strobe",
              label: `${bar("WR")} is LOW for`,
              value: (1.5 + N) * T - 80,
              unit: "ns",
              digits: 0,
            }
          : {
              id: "tad",
              label: "Address to data, at most",
              value: (2.5 + N) * T - 225,
              unit: "ns",
              digits: 0,
            },
      ],
    };
  },
  steps: [
    {
      label: "Opcode fetch",
      body: `Every instruction begins with this cycle. Follow it from left to right: ALE with the address in T1, $\\overline{RD}$ LOW from T2, the opcode on AD7–AD0 in T3.\nIn T4 the bus rests while the opcode is decoded. The status is 0, 1, 1. At 3 MHz:\n$$t = 4 \\times 333.3\\text{ ns} = 1.33\\ \\mu\\text{s}$$`,
      expect: { states: 4, time: 1.333, status: "0, 1, 1" },
    },
    {
      label: "Memory read",
      body: "Choose *Memory read*. The first three states look the same, but there is no T4, and S0 is now 0. The byte 41H is data, not an opcode.",
      set: { cycle: "read" },
      expect: { states: 3, time: 1, status: "0, 1, 0" },
    },
    {
      label: "Find the access time",
      body: "How long may the memory take, from the address to the data?\n$$t_{AD} = 2.5 \\times 333.3 - 225 = 608\\text{ ns}$$\nAn EPROM with an access time of 450 ns is fast enough.",
      expect: { tad: 608 },
    },
    {
      label: "Memory write",
      body: `Choose *Memory write*. Now $\\overline{WR}$ goes LOW, and $\\overline{RD}$ stays HIGH.\nLook at AD7–AD0: there is no gap after the address. The processor itself sends the data, so it need not wait for anybody.`,
      set: { cycle: "write" },
      expect: { status: "0, 0, 1", strobe: 420 },
    },
    {
      label: "I/O read",
      body: `Choose *I/O read*. This is the second half of IN 05H. IO/$\\overline{M}$ is HIGH, so the memory chips stay quiet and a port answers. The port number 05H appears on both halves of the address bus.`,
      set: { cycle: "ior" },
      expect: { status: "1, 1, 0" },
    },
    {
      label: "I/O write",
      body: "Choose *I/O write*, the last cycle of OUT 05H. Compare it with the memory write. Only IO/$\\overline{M}$ and the address are different.",
      set: { cycle: "iow" },
      expect: { status: "1, 0, 1" },
    },
    {
      label: "Insert wait states",
      body: `Go back to *Memory read* and set 2 wait states. READY is LOW in T2, so two states Tw follow. The address and $\\overline{RD}$ do not move during this time.\n$$t_{AD} = (2.5 + 2) \\times 333.3 - 225 = 1275\\text{ ns}$$`,
      set: { cycle: "read", wait: 2 },
      expect: { states: 5, tad: 1275 },
    },
    {
      label: "Slow the clock down",
      body: "Set the wait states back to 0 and the clock to 1 MHz. Now $T = 1000$ ns, and even a very slow memory is fast enough:\n$$t_{AD} = 2.5 \\times 1000 - 225 = 2275\\text{ ns}$$\nThe price is that every instruction takes three times as long.",
      set: { wait: 0, clock: 1 },
      expect: { tad: 2275, time: 3 },
    },
  ],
  observations: {
    paragraphs: ["All values are for a 3 MHz clock without wait states."],
    table: {
      headers: [
        "Machine cycle",
        "IO/$\\overline{M}$",
        "S1",
        "S0",
        "Strobe",
        "T-states",
      ],
      rows: [
        ["Opcode fetch", 0, 1, 1, "$\\overline{RD}$", 4],
        ["Memory read", 0, 1, 0, "$\\overline{RD}$", 3],
        ["Memory write", 0, 0, 1, "$\\overline{WR}$", 3],
        ["I/O read", 1, 1, 0, "$\\overline{RD}$", 3],
        ["I/O write", 1, 0, 1, "$\\overline{WR}$", 3],
      ],
    },
  },
  conclusion: [
    "All machine cycles begin with the address and ALE, followed by a LOW read or write strobe. IO/$\\overline{M}$, S1 and S0 tell the cycles apart.",
    "At 3 MHz the memory has 608 ns to answer. Each wait state adds one clock period of 333 ns.",
  ],
});
