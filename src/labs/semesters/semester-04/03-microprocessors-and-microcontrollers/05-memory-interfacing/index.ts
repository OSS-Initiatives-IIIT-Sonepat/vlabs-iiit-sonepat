import { modelLab } from "@/labs/model/model-lab";
import { bar, box, h4, on, wire, words } from "@/labs/model/mpu";

const ADDRESSES = [
  0x0000, 0x1fff, 0x2000, 0x8000, 0x9abc, 0x9fff, 0xa000, 0xc010, 0xffff,
];

export const memoryInterfacing8085Lab = modelLab({
  id: "8085-memory-interfacing",
  title: "Memory Interfacing with a 74LS138 Decoder",
  description:
    "Connect an 8 KB EPROM and an 8 KB RAM to the 8085, send addresses, and see which chip answers.",
  tags: ["8085", "memory interfacing", "74ls138", "eprom", "ram", "memory map"],
  aim: "To give a 2764 EPROM and a 6264 RAM their own address ranges with a 74LS138 decoder, and to test the memory map.",
  theory: [
    "The 8085 can address 64 KB, but a memory chip is usually smaller. Several chips share the same address and data lines. For each address exactly *one* of them may answer. An **address decoder** makes this choice.",
    "**How many address lines does the chip need?** The 2764 and the 6264 hold 8 KB each:",
    "$$8\\text{ KB} = 8192 = 2^{13}$$",
    "So 13 lines, A12–A0, go straight to both chips. They select a byte *inside* a chip.",
    "**The other three lines,** A15, A14 and A13, select the *chip*. They go to the 74LS138, which has eight outputs, one for each block of 8 KB:",
    "$$\\boxed{n = 4A_{15} + 2A_{14} + A_{13}}$$",
    "Only output $\\overline{Y_n}$ is LOW. It drives the chip select of the memory.",
    "**The memory map.** Block $n$ begins at $n \\times 2000H$:",
    "$$\\overline{Y_0}:\\ 0000H \\text{ to } 1FFFH$$",
    "$$\\overline{Y_4}:\\ 8000H \\text{ to } 9FFFH$$",
    "**Why is the EPROM at 0000H?** After a reset the 8085 begins at 0000H. It must find a program there at once, and only an EPROM keeps it without power.",
    "**Example.** The address 9ABCH is 1001 1010 1011 1100 in binary. Its three upper bits are 100, so $n = 4$, and the RAM answers. The place inside the chip is",
    "$$9ABCH - 8000H = 1ABCH$$",
    "**Only for memory cycles.** IO/$\\overline{M}$ is connected to an active LOW enable input of the decoder. During an I/O cycle it is HIGH, and no memory chip is selected.",
    "**Reading and writing.** $\\overline{RD}$ goes to the output enable $\\overline{OE}$ of both chips. $\\overline{WR}$ goes only to the RAM, because an EPROM cannot be written in the circuit.",
  ],
  tools: [
    ["8085 with latch", "Address and data already separated"],
    ["74LS138", "3-to-8 decoder, outputs active LOW"],
    ["2764", "EPROM, 8 KB, chip select from Y0"],
    ["6264", "RAM, 8 KB, chip select from Y4 (can be moved)"],
  ],
  controls: [
    {
      kind: "choice",
      id: "address",
      label: "Address",
      options: ADDRESSES.map((a) => [h4(a), h4(a)] as const),
      value: "0000H",
    },
    {
      kind: "choice",
      id: "cycle",
      label: "Machine cycle",
      options: [
        ["read", "Memory read"],
        ["write", "Memory write"],
        ["io", "I/O read"],
      ],
      value: "read",
    },
    {
      kind: "choice",
      id: "ram",
      label: "RAM chip select comes from",
      options: [
        ["1", "Y1 (2000H–3FFFH)"],
        ["4", "Y4 (8000H–9FFFH)"],
        ["7", "Y7 (E000H–FFFFH)"],
      ],
      value: "4",
    },
  ],
  compute: (v) => {
    const chosen = parseInt(String(v.address), 16);
    // a port number stands on both halves of the address bus
    const address = v.cycle === "io" ? (chosen & 0xff) * 0x101 : chosen;
    const ram = Number(v.ram);
    const cycle = String(v.cycle);
    const io = cycle === "io";
    const block = address >> 13;
    const y = io ? null : block;
    const [rd, wr] = [cycle !== "write", cycle === "write"];
    const eprom = y === 0;
    const isRam = y === ram;
    const chip = eprom ? "EPROM" : isRam ? "RAM" : "none";
    const effect = io
      ? "no memory chip"
      : eprom
        ? rd
          ? "EPROM sends a byte"
          : "nothing is stored"
        : isRam
          ? rd
            ? "RAM sends a byte"
            : "RAM stores the byte"
          : "nobody answers";
    const bits = address.toString(2).padStart(16, "0");
    return {
      views: [
        {
          kind: "diagram",
          title: `${h4(address)}: ${effect}`,
          width: 680,
          height: 400,
          nodes: [
            box("cpu", 70, 205, 110, 350, `8085\n\n${h4(address)}`),
            box(
              "dec",
              285,
              100,
              126,
              150,
              `74LS138\nCBA = ${bits.slice(0, 3)}\n${y === null ? "disabled" : `${bar(`Y${y}`)} is LOW`}`,
              y === null ? "faint" : "active",
            ),
            box("eprom", 590, 95, 150, 150, "2764\nEPROM 8 KB", on(eprom)),
            box("ram", 590, 300, 150, 170, "6264\nRAM 8 KB", on(isRam)),
            { id: "data", x: 445, y: 290, w: 9, h: 9, shape: "start" },
            words(
              "y-ram",
              390,
              182,
              60,
              `${bar(`Y${ram}`)} = ${isRam ? 0 : 1}`,
            ),
            words("e-cs", 498, 40, 40, bar("CE")),
            words("r-cs", 498, 224, 40, bar("CS")),
            words("e-oe", 498, 137, 40, bar("OE")),
            words("r-oe", 498, 339, 40, bar("OE")),
            words("r-we", 498, 367, 40, bar("WE")),
          ],
          edges: [
            wire(
              "cpu",
              "dec",
              [
                [125, 70],
                [222, 70],
              ],
              {
                bus: true,
                label: `A15–A13 = ${bits.slice(0, 3)}`,
                tone: on(!io),
              },
            ),
            wire(
              "cpu",
              "dec",
              [
                [125, 130],
                [222, 130],
              ],
              { label: `IO/${bar("M")} = ${io ? 1 : 0}`, tone: on(io) },
            ),
            wire(
              "dec",
              "eprom",
              [
                [348, 50],
                [515, 50],
              ],
              { label: `${bar("Y0")} = ${eprom ? 0 : 1}`, tone: on(eprom) },
            ),
            wire(
              "dec",
              "ram",
              [
                [348, 150],
                [362, 150],
                [362, 234],
                [515, 234],
              ],
              { tone: on(isRam) },
            ),
            wire(
              "cpu",
              "eprom",
              [
                [125, 210],
                [420, 210],
                [420, 78],
                [515, 78],
              ],
              { bus: true, tone: on(!io) },
            ),
            wire(
              "cpu",
              "ram",
              [
                [125, 210],
                [420, 210],
                [420, 262],
                [515, 262],
              ],
              {
                bus: true,
                tone: on(!io),
              },
            ),
            wire(
              "cpu",
              "ram",
              [
                [150, 210],
                [330, 210],
              ],
              { bus: true, head: "none", label: "A12–A0", tone: on(!io) },
            ),
            ...(
              [
                [
                  "cpu",
                  [
                    [445, 290],
                    [125, 290],
                  ],
                  chip !== "none" && !(eprom && wr),
                  "D7–D0",
                ],
                [
                  "eprom",
                  [
                    [515, 106],
                    [445, 106],
                    [445, 290],
                  ],
                  eprom && rd,
                  undefined,
                ],
                [
                  "ram",
                  [
                    [515, 290],
                    [445, 290],
                  ],
                  isRam,
                  undefined,
                ],
              ] as const
            ).map(([node, path, used, label]) => {
              // a write runs the other way
              const out = wr && node !== "eprom";
              return wire(
                out && node === "ram"
                  ? "data"
                  : node === "cpu" && !out
                    ? "data"
                    : node,
                out && node === "ram"
                  ? "ram"
                  : node === "cpu" && !out
                    ? "cpu"
                    : "data",
                out ? [...path].reverse() : path,
                {
                  bus: true,
                  label,
                  tone: on(used),
                  head:
                    used && node !== "eprom" && !(node === "ram" && rd)
                      ? "arrow"
                      : "none",
                },
              );
            }),
            wire(
              "cpu",
              "eprom",
              [
                [125, 349],
                [470, 349],
                [470, 147],
                [515, 147],
              ],
              { tone: on(rd) },
            ),
            wire(
              "cpu",
              "ram",
              [
                [125, 349],
                [515, 349],
              ],
              { label: `${bar("RD")} = ${rd ? 0 : 1}`, tone: on(rd) },
            ),
            wire(
              "cpu",
              "ram",
              [
                [125, 377],
                [515, 377],
              ],
              { label: `${bar("WR")} = ${wr ? 0 : 1}`, tone: on(wr) },
            ),
          ],
        },
        {
          kind: "diagram",
          title: "Memory map: 64 KB in eight blocks of 8 KB",
          width: 680,
          height: 78,
          nodes: Array.from({ length: 8 }, (_, n) =>
            box(
              `m${n}`,
              46 + n * 84,
              39,
              80,
              66,
              `${n === 0 ? "EPROM" : n === ram ? "RAM" : "empty"}\n${h4(n * 0x2000)}\n${h4(n * 0x2000 + 0x1fff)}`,
              n === y ? "active" : n === 0 || n === ram ? "done" : "faint",
            ),
          ),
          edges: [],
        },
      ],
      readings: [
        { id: "chip", label: "Selected chip", value: chip },
        {
          id: "y",
          label: "LOW output",
          value: y === null ? "none" : `Y${y}`,
        },
        {
          id: "offset",
          label: "Place inside the chip",
          value: chip === "none" ? "—" : h4(address & 0x1fff),
        },
        { id: "effect", label: "What happens", value: effect },
      ],
    };
  },
  steps: [
    {
      label: "Read the first byte",
      body: "The address is 0000H, the first one after a reset. A15, A14 and A13 are 000, so Y0 is LOW and the EPROM answers.",
      expect: { chip: "EPROM", y: "Y0", offset: "0000H" },
    },
    {
      label: "Go to the end of the EPROM",
      body: "Choose 1FFFH. All 13 lower lines are 1, but the three upper ones are still 0. This is the last byte of the EPROM.",
      set: { address: "1FFFH" },
      expect: { chip: "EPROM", offset: "1FFFH" },
    },
    {
      label: "One byte further",
      body: "Choose 2000H. Now A13 is 1 and Y1 is LOW. Nothing is connected to Y1, so nobody answers. The processor would read a meaningless byte.",
      set: { address: "2000H" },
      expect: { chip: "none", y: "Y1", effect: "nobody answers" },
    },
    {
      label: "Find the RAM",
      body: "Choose 9ABCH. The upper bits are 100:\n$$n = 4 \\times 1 + 2 \\times 0 + 0 = 4$$\nY4 selects the RAM. The place inside the chip is\n$$9ABCH - 8000H = 1ABCH$$",
      set: { address: "9ABCH" },
      expect: { chip: "RAM", y: "Y4", offset: "1ABCH" },
    },
    {
      label: "Write to the RAM",
      body: `Change the cycle to *Memory write*. $\\overline{RD}$ is HIGH and $\\overline{WR}$ is LOW. The chip select has not changed.`,
      set: { cycle: "write" },
      expect: { effect: "RAM stores the byte" },
    },
    {
      label: "Write to the EPROM",
      body: `Keep the write cycle and choose 0000H. The EPROM is selected, but it has no $\\overline{WE}$ input. The byte is lost.`,
      set: { address: "0000H" },
      expect: { chip: "EPROM", effect: "nothing is stored" },
    },
    {
      label: "Try an I/O cycle",
      body: "Choose *I/O read*. IO/$\\overline{M}$ is HIGH and switches the whole decoder off. A port may now use the bus without being disturbed by the memory.",
      set: { cycle: "io" },
      expect: { chip: "none", y: "none", effect: "no memory chip" },
    },
    {
      label: "Move the RAM",
      body: "Connect the chip select of the RAM to Y7, choose *Memory read* and the address FFFFH. The same chip now answers at the top of the memory, from E000H to FFFFH. One wire decides the whole address range.",
      set: { ram: "7", cycle: "read", address: "FFFFH" },
      expect: { chip: "RAM", y: "Y7", offset: "1FFFH" },
    },
  ],
  observations: {
    paragraphs: ["The RAM chip select is connected to Y4."],
    table: {
      headers: ["Address", "A15 A14 A13", "LOW output", "Chip"],
      rows: [
        ["0000H", "000", "Y0", "EPROM"],
        ["1FFFH", "000", "Y0", "EPROM"],
        ["2000H", "001", "Y1", "none"],
        ["8000H", "100", "Y4", "RAM"],
        ["9ABCH", "100", "Y4", "RAM"],
        ["9FFFH", "100", "Y4", "RAM"],
        ["A000H", "101", "Y5", "none"],
      ],
    },
  },
  conclusion: [
    "The lower 13 address lines select a byte inside an 8 KB chip, and the upper three select the chip through the 74LS138. The EPROM answers from 0000H to 1FFFH and the RAM from 8000H to 9FFFH.",
    "IO/$\\overline{M}$ at the enable input keeps the memory quiet during I/O cycles. Moving one chip select wire moves the chip to another block.",
  ],
});
