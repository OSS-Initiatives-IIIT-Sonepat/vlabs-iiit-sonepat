import { modelLab } from "@/labs/model/model-lab";
import { bar, box, h2, h4, on, wire, words } from "@/labs/model/mpu";

const DATA: Record<string, number> = {
  "2050": 0x41,
  "8127": 0x9c,
  "00FF": 0x3e,
};
const MOMENTS = {
  t1a: { at: 0.25, name: "T1, first half" },
  t1b: { at: 0.8, name: "T1, second half" },
  t2: { at: 1.3, name: "T2" },
  t3: { at: 2.3, name: "T3" },
} as const;

export const addressLatch8085Lab = modelLab({
  id: "8085-address-latch",
  title: "Separating Address and Data with ALE and a 74LS373",
  description:
    "The 8085 sends the lower address and the data over the same eight pins. Follow one memory read and see how a latch keeps them apart.",
  tags: [
    "8085",
    "ale",
    "74ls373",
    "latch",
    "multiplexed bus",
    "demultiplexing",
  ],
  aim: "To separate the lower address byte from the data on the pins AD7–AD0 with a 74LS373 latch, and to see what goes wrong without it.",
  theory: [
    "The 8085 needs 16 address lines, 8 data lines and many control signals, but its package has only 40 pins. The designers saved eight pins: AD7–AD0 carry the lower half of the **address** first and the **data** afterwards. This is called a *multiplexed* bus.",
    "**The problem.** A memory chip needs the whole address for as long as it is being read. But the lower half disappears from the pins after the first clock period.",
    "**The solution.** A latch outside the processor remembers the lower address. The 74LS373 has eight of them. Its enable input G decides what they do:",
    "$$\\begin{array}{c|l} G & \\text{output } Q \\\\ \\hline 1 & \\text{follows the input (transparent)} \\\\ 0 & \\text{keeps the last value} \\end{array}$$",
    "**ALE** (address latch enable) drives G. It is HIGH only in the first half of T1, just when the address is on the pins. When it falls, the latch closes and keeps the address.",
    "**From then on** there are three separate buses:",
    "$$A_{15}\\text{–}A_8:\\ \\text{direct from the 8085}$$",
    "$$A_7\\text{–}A_0:\\ \\text{from the latch}$$",
    "$$D_7\\text{–}D_0:\\ AD_7\\text{–}AD_0 \\text{ after T1}$$",
    "**The full address** is put together from the two halves. For A15–A8 = 20H and A7–A0 = 50H:",
    "$$\\boxed{\\text{address} = 256 \\times \\text{high} + \\text{low}}$$",
    "$$20H, 50H \\Rightarrow 2050H$$",
    "The output enable of the 74LS373 is active LOW and is tied to ground, so its outputs are always on.",
  ],
  tools: [
    ["8085", "Performs one memory read cycle"],
    ["74LS373", "Octal transparent latch, G from ALE"],
    ["Memory", "Three bytes are prepared: 2050H, 8127H and 00FFH"],
  ],
  controls: [
    {
      kind: "choice",
      id: "address",
      label: "Address to read",
      options: Object.keys(DATA).map((a) => [a, `${a}H`] as const),
      value: "2050",
    },
    {
      kind: "choice",
      id: "moment",
      label: "Moment",
      options: Object.entries(MOMENTS).map(([k, m]) => [k, m.name] as const),
      value: "t1a",
    },
    { kind: "check", id: "latch", label: "74LS373 fitted", value: true },
  ],
  compute: (v) => {
    const address = parseInt(String(v.address), 16);
    const data = DATA[String(v.address)];
    const moment = String(v.moment) as keyof typeof MOMENTS;
    const fitted = v.latch === true;
    const ale = moment === "t1a";
    const inT1 = ale || moment === "t1b";
    const reading = moment === "t2" || moment === "t3";
    const pins = inT1 ? h2(address) : moment === "t3" ? h2(data) : "floating";
    // without the latch the memory sees whatever is on the pins
    const low = fitted || inT1 ? h2(address) : pins;
    const seen =
      low === "floating"
        ? `${h2(address >> 8).slice(0, 2)}??H`
        : `${h2(address >> 8).slice(0, 2)}${low}`;
    const right = seen === h4(address);
    const [hi, lo] = [h2(address >> 8), h2(address)];
    return {
      views: [
        {
          kind: "diagram",
          title: `${MOMENTS[moment].name}: AD7–AD0 ${inT1 ? "carry the address" : moment === "t3" ? "carry the data" : "float, the memory is not ready yet"}`,
          width: 660,
          height: 350,
          nodes: [
            box("cpu", 85, 180, 120, 300, "8085"),
            fitted
              ? box(
                  "latch",
                  335,
                  205,
                  120,
                  90,
                  `74LS373\nG = ${ale ? 1 : 0}\n${ale ? "transparent" : "holds"}`,
                  ale ? "active" : "done",
                )
              : box(
                  "latch",
                  335,
                  205,
                  120,
                  90,
                  "no latch\n(plain wires)",
                  "wrong",
                ),
            box(
              "mem",
              575,
              180,
              120,
              300,
              `Memory\n\naddress seen\n${seen}`,
              right ? "done" : "wrong",
            ),
            {
              id: "tap",
              x: 195,
              y: 205,
              w: 9,
              h: 9,
              shape: "start",
            },
          ],
          edges: [
            wire(
              "cpu",
              "mem",
              [
                [145, 100],
                [515, 100],
              ],
              { bus: true, label: `A15–A8 = ${hi}`, tone: "active" },
            ),
            wire(
              "cpu",
              "mem",
              [
                [145, 55],
                [515, 55],
              ],
              {
                label: `${bar("RD")} = ${reading ? 0 : 1}`,
                tone: on(reading),
              },
            ),
            // out of the 8085 in T1, into it in T3
            wire(
              moment === "t3" ? "tap" : "cpu",
              moment === "t3" ? "cpu" : "tap",
              moment === "t3"
                ? [
                    [195, 205],
                    [145, 205],
                  ]
                : [
                    [145, 205],
                    [195, 205],
                  ],
              {
                bus: true,
                head: moment === "t3" ? "arrow" : "none",
                label: `AD7–AD0\n${pins}`,
                tone: inT1 ? "active" : moment === "t3" ? "done" : undefined,
              },
            ),
            wire(
              "tap",
              "latch",
              [
                [195, 205],
                [275, 205],
              ],
              {
                bus: true,
                tone: inT1 ? "active" : moment === "t3" ? "done" : undefined,
              },
            ),
            wire(
              "latch",
              "mem",
              [
                [395, 205],
                [515, 205],
              ],
              {
                bus: true,
                label: `A7–A0\n${low}`,
                tone: right ? "active" : "wrong",
              },
            ),
            wire(
              moment === "t3" ? "mem" : "tap",
              moment === "t3" ? "tap" : "mem",
              moment === "t3"
                ? [
                    [515, 305],
                    [195, 305],
                    [195, 210],
                  ]
                : [
                    [195, 205],
                    [195, 305],
                    [515, 305],
                  ],
              {
                bus: true,
                head: moment === "t3" ? "arrow" : "none",
                label: `D7–D0${moment === "t3" ? ` = ${h2(data)}` : ""}`,
                tone: moment === "t3" ? "done" : undefined,
              },
            ),
            wire(
              "cpu",
              "latch",
              [
                [145, 275],
                [335, 275],
                [335, 250],
              ],
              { label: `ALE = ${ale ? 1 : 0}`, tone: on(ale) },
            ),
          ],
        },
        {
          kind: "timing",
          title: "The same moment in the memory read cycle (red line)",
          columns: ["T1", "T2", "T3"],
          cursor: MOMENTS[moment].at,
          signals: [
            {
              name: "ALE",
              levels: [
                [0, 1],
                [0.5, 0],
              ],
            },
            { name: "A15–A8", bus: [{ from: 0.05, to: 3, label: hi }] },
            {
              name: "AD7–AD0",
              bus: [
                { from: 0.05, to: 1.05, label: `address ${lo}` },
                { from: 1.75, to: 2.65, label: `data ${h2(data)}` },
              ],
            },
            ...(fitted
              ? [
                  {
                    name: "latch output",
                    bus: [{ from: 0.1, to: 3, label: `A7–A0 = ${lo}` }],
                  },
                ]
              : []),
            {
              name: "RD",
              low: true,
              levels: [
                [0, 1],
                [1.05, 0],
                [2.5, 1],
              ],
            },
          ],
        },
      ],
      readings: [
        { id: "ale", label: "ALE", value: ale ? "1" : "0" },
        { id: "pins", label: "On AD7–AD0", value: pins },
        { id: "low", label: "A7–A0 at the memory", value: low },
        { id: "seen", label: "Address seen", value: seen },
        {
          id: "verdict",
          label: "Address",
          value: right ? "correct" : "wrong",
        },
      ],
    };
  },
  steps: [
    {
      label: "The address goes out",
      body: "The processor wants to read the byte at 2050H. In the first half of T1, A15–A8 carry 20H and AD7–AD0 carry 50H.\nALE is HIGH, so the latch is transparent: its output already shows 50H.",
      expect: { ale: "1", pins: "50H", seen: "2050H" },
    },
    {
      label: "ALE falls",
      body: "Go to the second half of T1. ALE has gone LOW, and the latch has closed with 50H inside. The pins still carry 50H, but the latch no longer needs them.",
      set: { moment: "t1b" },
      expect: { ale: "0", low: "50H" },
    },
    {
      label: "The pins are released",
      body: `In T2 the processor lets go of AD7–AD0 and pulls $\\overline{RD}$ LOW. The pins float until the memory answers.\nThe memory still sees the full address 2050H, because its lower half comes from the latch.`,
      set: { moment: "t2" },
      expect: { pins: "floating", seen: "2050H", verdict: "correct" },
    },
    {
      label: "The data comes back",
      body: "In T3 the memory puts the byte 41H on the same eight wires. The latch ignores it, since G is 0. Address and data are now cleanly separated.",
      set: { moment: "t3" },
      expect: { pins: "41H", low: "50H", seen: "2050H" },
    },
    {
      label: "Take the latch away",
      body: "Remove the tick at *74LS373 fitted* and go back to T2. The lower address lines now hang directly on the floating pins. The memory has lost half of its address.",
      set: { latch: false, moment: "t2" },
      expect: { seen: "20??H", verdict: "wrong" },
    },
    {
      label: "Look at T3 without the latch",
      body: "In T3 the data itself appears on the address inputs: the memory would now look at 2041H instead of 2050H. The byte that is read has no meaning.",
      set: { moment: "t3" },
      expect: { seen: "2041H", verdict: "wrong" },
    },
    {
      label: "Try another address",
      body: "Fit the latch again and read 8127H. The latch holds 27H, and the data is 9CH.",
      set: { latch: true, address: "8127" },
      expect: { low: "27H", pins: "9CH", seen: "8127H" },
    },
  ],
  observations: {
    paragraphs: [
      "The table follows the read of 2050H. The last column stays the same during the whole cycle.",
    ],
    table: {
      headers: ["Moment", "ALE", "AD7–AD0", "Latch output"],
      rows: [
        ["T1, first half", 1, "50H (address)", "50H"],
        ["T1, second half", 0, "50H (address)", "50H"],
        ["T2", 0, "floating", "50H"],
        ["T3", 0, "41H (data)", "50H"],
      ],
    },
  },
  conclusion: [
    "The pins AD7–AD0 carry the lower address in T1 and the data afterwards. A 74LS373 with G connected to ALE stores the address at the falling edge of ALE and holds it for the rest of the machine cycle.",
    "Without the latch the memory loses its lower address in T2, and reading is impossible.",
  ],
});
