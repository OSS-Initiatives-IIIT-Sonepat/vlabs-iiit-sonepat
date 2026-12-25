import { modelLab } from "@/labs/model/model-lab";
import { box, h2, h4, on, wire, words } from "@/labs/model/mpu";

const INPUTS = [
  { id: "trap", name: "TRAP", vector: 0x24, mask: 0, sense: "edge and level" },
  { id: "r75", name: "RST 7.5", vector: 0x3c, mask: 4, sense: "rising edge" },
  { id: "r65", name: "RST 6.5", vector: 0x34, mask: 2, sense: "HIGH level" },
  { id: "r55", name: "RST 5.5", vector: 0x2c, mask: 1, sense: "HIGH level" },
  { id: "intr", name: "INTR", vector: null, mask: 0, sense: "HIGH level" },
] as const;

export const interrupts8085Lab = modelLab({
  id: "8085-interrupts",
  title: "Interrupts of the 8085: Priority, Masks and Vectors",
  description:
    "Raise several interrupts at once, set the masks and the enable flip-flop, and see which one the processor serves.",
  tags: ["8085", "interrupt", "trap", "rst 7.5", "sim", "rim", "vector"],
  aim: "To find out which of the five interrupts of the 8085 is served, and to control them with EI, DI and SIM.",
  theory: [
    "A processor could ask every device again and again whether it needs something. This is called polling, and it wastes time. With an **interrupt** the device asks for attention itself: it raises a line, and the processor breaks off its program.",
    "**What happens?** The 8085 finishes the present instruction, pushes PC onto the stack, and jumps to a fixed address, the **vector**. After the service routine, RET leads back to the program.",
    "**The five inputs,** with the highest priority first:",
    "$$\\begin{array}{l|c|l} \\text{Input} & \\text{Vector} & \\text{Reacts to} \\\\ \\hline \\text{TRAP} & 0024H & \\text{edge and level} \\\\ \\text{RST 7.5} & 003CH & \\text{rising edge} \\\\ \\text{RST 6.5} & 0034H & \\text{HIGH level} \\\\ \\text{RST 5.5} & 002CH & \\text{HIGH level} \\\\ \\text{INTR} & \\text{from device} & \\text{HIGH level} \\end{array}$$",
    "**The number gives the vector.** Multiply it by 8:",
    "$$\\boxed{\\text{vector} = 8 \\times n}$$",
    "$$8 \\times 7.5 = 60 = 3CH$$",
    "TRAP is the same as *RST 4.5*: $8 \\times 4.5 = 36 = 24H$.",
    "**Two gates stand in the way.** The first is the *interrupt enable flip-flop*. EI switches it on, DI switches it off, and a reset or an accepted interrupt also switches it off. The second is a *mask* for each of RST 7.5, 6.5 and 5.5.",
    "**TRAP passes both gates.** It cannot be switched off and is used for emergencies such as a power failure. INTR has no mask, but it needs EI.",
    "**SIM** (set interrupt mask) copies the masks from A. A mask bit of 1 *blocks* the input, and a reset sets all three masks. Bit 3 must be 1, or the masks stay as they are:",
    "$$\\boxed{A = 0\\,0\\,0\\,0\\;1\\;M_{7.5}\\;M_{6.5}\\;M_{5.5}}$$",
    "**INTR** has no vector of its own. The device sends an instruction, usually RST $n$, when the processor answers with $\\overline{INTA}$.",
  ],
  tools: [
    ["8085", "Five interrupt inputs"],
    ["EI and DI", "Interrupt enable flip-flop"],
    ["SIM", "Masks of RST 7.5, RST 6.5 and RST 5.5"],
  ],
  controls: [
    ...INPUTS.map(
      (i) =>
        ({
          kind: "check",
          id: i.id,
          label: `${i.name} is requested`,
          value: false,
        }) as const,
    ),
    { kind: "check", id: "ei", label: "EI has been executed", value: false },
    { kind: "check", id: "m75", label: "Mask RST 7.5", value: false },
    { kind: "check", id: "m65", label: "Mask RST 6.5", value: false },
    { kind: "check", id: "m55", label: "Mask RST 5.5", value: false },
  ],
  compute: (v) => {
    const ei = v.ei === true;
    const masks = (v.m75 ? 4 : 0) + (v.m65 ? 2 : 0) + (v.m55 ? 1 : 0);
    const rows = INPUTS.map((i) => {
      const asked = v[i.id] === true;
      const pastMask = asked && !(masks & i.mask);
      return {
        ...i,
        asked,
        pastMask,
        ready: pastMask && (ei || i.id === "trap"),
      };
    });
    const served = rows.find((r) => r.ready);
    const vector = served
      ? served.vector === null
        ? "from device"
        : h4(served.vector)
      : "—";
    const y = (k: number) => 62 + k * 58;
    return {
      views: [
        {
          kind: "diagram",
          title: served
            ? `${served.name} is served${rows.some((r) => r.asked && r !== served) ? ". The others wait" : ""}.`
            : rows.some((r) => r.asked)
              ? "Every request is blocked. The program goes on."
              : "No request. The program goes on.",
          width: 680,
          height: 335,
          nodes: [
            words("h1", 70, 18, 120, "request"),
            words("h2", 220, 18, 120, "mask (SIM)"),
            words("h3", 365, 18, 120, "enable (EI)"),
            words("h4", 480, 18, 110, "priority"),
            ...rows.flatMap((r, k) => [
              box(`i${k}`, 70, y(k), 110, 38, r.name, on(r.asked)),
              r.mask
                ? box(
                    `m${k}`,
                    220,
                    y(k),
                    100,
                    38,
                    masks & r.mask ? "1: blocked" : "0: open",
                    masks & r.mask ? "wrong" : "done",
                  )
                : box(`m${k}`, 220, y(k), 100, 38, "no mask", "faint"),
              r.id === "trap"
                ? box(`e${k}`, 365, y(k), 100, 38, "always open", "faint")
                : box(
                    `e${k}`,
                    365,
                    y(k),
                    100,
                    38,
                    ei ? "on: open" : "off: blocked",
                    ei ? "done" : "wrong",
                  ),
              box(
                `p${k}`,
                480,
                y(k),
                50,
                38,
                String(k + 1),
                r === served ? "active" : r.ready ? "amber" : "faint",
              ),
            ]),
            box(
              "pc",
              612,
              y(2),
              116,
              96,
              served ? `CALL\n${vector}\n\nEI is now off` : "PC\nunchanged",
              on(!!served),
            ),
          ],
          edges: rows.flatMap((r, k) => [
            wire(
              `i${k}`,
              `m${k}`,
              [
                [125, y(k)],
                [170, y(k)],
              ],
              {
                tone: on(r.asked),
              },
            ),
            wire(
              `m${k}`,
              `e${k}`,
              [
                [270, y(k)],
                [315, y(k)],
              ],
              {
                tone: on(r.pastMask),
              },
            ),
            wire(
              `e${k}`,
              `p${k}`,
              [
                [415, y(k)],
                [455, y(k)],
              ],
              {
                tone: on(r.ready),
              },
            ),
            ...(r === served
              ? [
                  wire(
                    `p${k}`,
                    "pc",
                    [
                      [505, y(k)],
                      [528, y(k)],
                      [528, y(2)],
                      [554, y(2)],
                    ],
                    { tone: "active" as const },
                  ),
                ]
              : []),
          ]),
        },
        {
          kind: "table",
          title: "The inputs",
          headers: ["Priority", "Input", "Reacts to", "Vector"],
          rows: rows.map((r, k) => [
            k + 1,
            r.name,
            r.sense,
            r.vector === null ? "from the device" : h4(r.vector),
          ]),
          marked: served ? [rows.indexOf(served)] : [],
        },
      ],
      readings: [
        { id: "served", label: "Served", value: served?.name ?? "none" },
        { id: "vector", label: "Jump to", value: vector },
        { id: "sim", label: "A for SIM", value: h2(8 + masks) },
        {
          id: "waiting",
          label: "Requests that wait",
          value: rows.filter((r) => r.asked && r !== served).length,
        },
      ],
    };
  },
  steps: [
    {
      label: "Ask without EI",
      body: "RST 7.5 is requested, but EI has not been executed. Interrupts are switched off like this after every reset. The request is blocked, and the program goes on.",
      set: { r75: true },
      expect: { served: "none", waiting: 1 },
    },
    {
      label: "Execute EI",
      body: "Tick *EI has been executed*. RST 7.5 now gets through, and the processor jumps to\n$$8 \\times 7.5 = 60 = 3CH$$",
      set: { ei: true },
      expect: { served: "RST 7.5", vector: "003CH" },
    },
    {
      label: "Two requests at once",
      body: "Request RST 6.5 and RST 5.5 as well. RST 7.5 has the higher priority and is served first. The two others wait.",
      set: { r65: true, r55: true },
      expect: { served: "RST 7.5", waiting: 2 },
    },
    {
      label: "Mask RST 7.5",
      body: "Tick *Mask RST 7.5*. The byte for SIM is 0000 1100, or 0CH:\n`MVI A,0CH` and then `SIM`.\nNow RST 6.5 is the highest one that gets through.",
      set: { m75: true },
      expect: { served: "RST 6.5", vector: "0034H", sim: "0CH" },
    },
    {
      label: "Mask all three",
      body: "Mask RST 6.5 and RST 5.5 too, and request INTR. The byte for SIM is 0FH. INTR has no mask, so it is served although it has the lowest priority.",
      set: { m65: true, m55: true, intr: true },
      expect: { served: "INTR", vector: "from device", sim: "0FH" },
    },
    {
      label: "Execute DI",
      body: "Remove the tick at *EI*. This closes the way for INTR as well. Nothing is served.",
      set: { ei: false },
      expect: { served: "none", waiting: 4 },
    },
    {
      label: "Use TRAP",
      body: "Request TRAP. Neither DI nor a mask can stop it. The processor jumps to 0024H at once.",
      set: { trap: true },
      expect: { served: "TRAP", vector: "0024H" },
    },
  ],
  observations: {
    paragraphs: ["RST 7.5, RST 6.5 and RST 5.5 are requested together."],
    table: {
      headers: ["EI", "A for SIM", "Served", "Vector"],
      rows: [
        ["no", "08H", "none", "—"],
        ["yes", "08H", "RST 7.5", "003CH"],
        ["yes", "0CH", "RST 6.5", "0034H"],
        ["yes", "0EH", "RST 5.5", "002CH"],
        ["yes", "0FH", "none", "—"],
      ],
    },
  },
  conclusion: [
    "A request is served if it is not masked, if interrupts are enabled, and if no higher one is waiting. The order is TRAP, RST 7.5, RST 6.5, RST 5.5, INTR.",
    "TRAP ignores both the masks and DI. When an interrupt is accepted, further ones are switched off, so the service routine must end with EI and RET.",
  ],
});
