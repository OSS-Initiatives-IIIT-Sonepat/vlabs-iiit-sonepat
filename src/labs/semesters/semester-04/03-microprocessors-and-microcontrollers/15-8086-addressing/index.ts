import { modelLab } from "@/labs/model/model-lab";
import { box, h4, on, wire, words } from "@/labs/model/mpu";

export const physical = (segment: number, offset: number) =>
  (segment * 16 + offset) & 0xfffff;
export const h5 = (n: number) =>
  `${n.toString(16).toUpperCase().padStart(5, "0")}H`;

const PAIRS = {
  code: ["CS", "IP", "next instruction"],
  data: ["DS", "SI", "data"],
  stack: ["SS", "SP", "top of the stack"],
  extra: ["ES", "DI", "destination of a string"],
} as const;
const SEGMENTS = [0x0000, 0x1000, 0x1200, 0x2000, 0xffff];
const OFFSETS = [0x0000, 0x0010, 0x0345, 0x2345, 0x2346, 0xffff];

export const addressing8086Lab = modelLab({
  id: "8086-segment-addressing",
  title: "The 8086: Segments and Physical Addresses",
  description:
    "Combine a segment and an offset into a 20-bit address, find the byte in the 1 MB memory, and count the bus cycles for a word.",
  tags: ["8086", "segment", "offset", "physical address", "bhe", "memory bank"],
  aim: "To calculate physical addresses from segment and offset, and to see how the 8086 reads a word from its two memory banks.",
  theory: [
    "The 8086 is the 16-bit successor of the 8085. It has 20 address lines and can address",
    "$$2^{20} = 1\\,048\\,576 \\text{ bytes} = 1\\text{ MB}$$",
    "But its registers have only 16 bits, enough for 64 KB. How can a 16-bit register point to 1 MB?",
    "**The solution: two registers.** A *segment register* tells where a 64 KB window begins, and an *offset* tells the distance from this beginning. The segment is moved to the left by four bits, which is one hexadecimal digit, and the offset is added:",
    "$$\\boxed{\\text{address} = \\text{segment} \\times 10H + \\text{offset}}$$",
    "**Example.** 1000H : 2345H gives",
    "$$10000H + 02345H = 12345H$$",
    "**Four windows** can be open at the same time: CS for the program, DS for data, SS for the stack and ES for strings. Each has its usual offset registers, for example CS with IP and SS with SP.",
    "**Many names, one place.** Segments overlap, since a new one can begin every 16 bytes. Different pairs may therefore mean the same byte.",
    "**After a reset** CS is FFFFH and IP is 0000H, so the first instruction is fetched from FFFF0H.",
    "**Two memory banks.** The 8086 has 16 data lines. The bytes with even addresses are on D7–D0, and those with odd addresses are on D15–D8. $A_0$ and $\\overline{BHE}$ select the banks:",
    "$$\\begin{array}{cc|l} \\overline{BHE} & A_0 & \\text{transfer} \\\\ \\hline 0 & 0 & \\text{word, both banks} \\\\ 0 & 1 & \\text{odd byte} \\\\ 1 & 0 & \\text{even byte} \\end{array}$$",
    "A word at an *even* address needs one bus cycle. At an *odd* address it needs two, because its bytes are in different rows. Programs keep their words at even addresses for this reason.",
  ],
  tools: [
    ["8086", "Four segment registers, 20 address lines"],
    ["Memory", "1 MB in an even and an odd bank"],
  ],
  controls: [
    {
      kind: "choice",
      id: "pair",
      label: "Registers",
      options: Object.entries(PAIRS).map(
        ([k, [s, o, use]]) => [k, `${s} : ${o} (${use})`] as const,
      ),
      value: "data",
    },
    {
      kind: "choice",
      id: "segment",
      label: "Segment",
      options: SEGMENTS.map((s) => [h4(s), h4(s)] as const),
      value: "1000H",
    },
    {
      kind: "choice",
      id: "offset",
      label: "Offset",
      options: OFFSETS.map((s) => [h4(s), h4(s)] as const),
      value: "0000H",
    },
    {
      kind: "choice",
      id: "size",
      label: "Read",
      options: [
        ["byte", "a byte"],
        ["word", "a word"],
      ],
      value: "byte",
    },
  ],
  compute: (v) => {
    const [sr, or, use] = PAIRS[String(v.pair) as keyof typeof PAIRS];
    const segment = parseInt(String(v.segment), 16);
    const offset = parseInt(String(v.offset), 16);
    const address = physical(segment, offset);
    const base = segment * 16;
    const wraps = base + offset > 0xfffff;
    const word = v.size === "word";
    const odd = address % 2 === 1;
    const cycles = word && odd ? 2 : 1;
    const second = physical(segment, (offset + 1) & 0xffff);
    // the megabyte lies across the drawing
    const px = (a: number) => 40 + (a / 0x100000) * 600;
    const [from, to] = [px(base), px(Math.min(base + 0x10000, 0x100000))];
    const wide = Math.max(to - from, 3);
    const digit = (n: number) =>
      n.toString(16).toUpperCase().padStart(5, "0").split("");
    const row = (
      id: string,
      y: number,
      digits: string[],
      tone?: "active" | "done",
    ) =>
      digits.map((c, i) => box(`${id}${i}`, 300 + i * 44, y, 40, 32, c, tone));
    const lane = (id: string, x: number, label: string, used: boolean) =>
      box(id, x, 45, 190, 58, label, on(used));
    const evenUsed = word || !odd;
    const oddUsed = word || odd;
    return {
      views: [
        {
          kind: "diagram",
          title: `${sr} : ${or} = ${h4(segment)} : ${h4(offset)}, ${use}`,
          width: 660,
          height: 170,
          nodes: [
            words("t1", 150, 30, 200, `${sr}, moved left by one digit`),
            words("t2", 150, 76, 200, `+ ${or}`),
            words("t3", 150, 134, 200, "= physical address"),
            ...row(
              "s",
              30,
              digit(base).map((c) => c),
            ),
            ...row("o", 76, digit(offset)),
            { id: "rule", x: 388, y: 104, w: 240, h: 2, shape: "bar" },
            ...row("p", 134, digit(address), "active"),
            words("n", 590, 30, 130, "the last digit is always 0", "faint"),
            words(
              "w",
              590,
              134,
              130,
              wraps ? "the carry is lost" : "20 bits",
              "faint",
            ),
          ],
          edges: [],
        },
        {
          kind: "diagram",
          title: "The whole memory, 1 MB. Green: the 64 KB window",
          width: 680,
          height: 110,
          nodes: [
            words("l", 45, 98, 90, "00000H"),
            words("r", 635, 98, 90, "FFFFFH"),
            { id: "all", x: 340, y: 62, w: 600, h: 34, shape: "frame" },
            box("win", from + wide / 2, 62, wide, 34, "", "done"),
            words(
              "at",
              Math.min(Math.max(px(address), 40), 640),
              14,
              80,
              h5(address),
            ),
          ],
          edges: [
            wire(
              "at",
              "win",
              [
                [px(address), 22],
                [px(address), 44],
              ],
              {
                tone: "wrong",
              },
            ),
          ],
        },
        {
          kind: "diagram",
          title: `Reading a ${v.size}: ${cycles} bus cycle${cycles > 1 ? "s" : ""}`,
          width: 660,
          height: 90,
          nodes: [
            lane(
              "oddbank",
              230,
              `odd bank, D15–D8\n${!oddUsed ? "not used" : h5(odd ? address : second)}${cycles === 2 ? "\nfirst cycle" : ""}`,
              oddUsed,
            ),
            lane(
              "evenbank",
              450,
              `even bank, D7–D0\n${!evenUsed ? "not used" : h5(odd ? second : address)}${cycles === 2 ? "\nsecond cycle" : ""}`,
              evenUsed,
            ),
          ],
          edges: [],
        },
      ],
      readings: [
        { id: "address", label: "Physical address", value: h5(address) },
        { id: "first", label: "Window from", value: h5(base) },
        {
          id: "last",
          label: "Window to",
          value: h5(physical(segment, 0xffff)),
        },
        { id: "cycles", label: "Bus cycles", value: cycles },
        {
          id: "bhe",
          label: "~BHE~, A0 (first cycle)",
          value: `${oddUsed ? 0 : 1}, ${odd ? 1 : 0}`,
        },
      ],
    };
  },
  steps: [
    {
      label: "The beginning of a segment",
      body: "DS is 1000H and SI is 0000H. The segment moves one digit to the left, and the address is 10000H. The window covers 64 KB, up to 1FFFFH.",
      expect: { address: "10000H", first: "10000H", last: "1FFFFH" },
    },
    {
      label: "Add an offset",
      body: "Choose the offset 2345H:\n$$10000H + 02345H = 12345H$$",
      set: { offset: "2345H" },
      expect: { address: "12345H" },
    },
    {
      label: "Another pair, the same byte",
      body: "Choose the segment 1200H and the offset 0345H:\n$$12000H + 00345H = 12345H$$\nThe window has moved, but the address is the same.",
      set: { segment: "1200H", offset: "0345H" },
      expect: { address: "12345H", first: "12000H" },
    },
    {
      label: "Where the 8086 starts",
      body: "Choose CS : IP with FFFFH and 0000H, the values after a reset. The first instruction is at FFFF0H, only 16 bytes below the end of the memory. It is usually a jump to the real start of the program.",
      set: { pair: "code", segment: "FFFFH", offset: "0000H" },
      expect: { address: "FFFF0H" },
    },
    {
      label: "Over the end",
      body: "Keep the segment and choose the offset 0010H. The sum is 100000H, which needs 21 bits. The carry is lost, and the address is 00000H: the memory closes to a ring.",
      set: { offset: "0010H" },
      expect: { address: "00000H" },
    },
    {
      label: "A word at an even address",
      body: "Choose DS : SI with 1000H and 2346H, and read a word. $A_0$ is 0 and $\\overline{BHE}$ is 0. Both banks answer together, and one bus cycle is enough.",
      set: { pair: "data", segment: "1000H", offset: "2346H", size: "word" },
      expect: { address: "12346H", cycles: 1, bhe: "0, 0" },
    },
    {
      label: "A word at an odd address",
      body: "Choose the offset 2345H. The low byte is in the odd bank, and the high byte is in the next row of the even bank. The 8086 has to read twice.",
      set: { offset: "2345H" },
      expect: { address: "12345H", cycles: 2, bhe: "0, 1" },
    },
  ],
  observations: {
    paragraphs: ["Segment and offset give the physical address:"],
    table: {
      headers: ["Segment", "Offset", "Segment × 10H", "Address"],
      rows: [
        [0x1000, 0x0000],
        [0x1000, 0x2345],
        [0x1200, 0x0345],
        [0xffff, 0x0000],
        [0xffff, 0x0010],
      ].map(([s, o]) => [h4(s), h4(o), h5(s * 16), h5(physical(s, o))]),
    },
  },
  conclusion: [
    "The 8086 forms a 20-bit address from a 16-bit segment, moved left by four bits, and a 16-bit offset. Several pairs can lead to the same byte.",
    "The memory consists of an even and an odd bank. A word at an even address takes one bus cycle, and a word at an odd address takes two.",
  ],
});
