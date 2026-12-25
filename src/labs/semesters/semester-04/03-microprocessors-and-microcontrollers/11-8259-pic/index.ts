import { modelLab } from "@/labs/model/model-lab";
import { bar, bin8, box, h2, h4, on, wire, words } from "@/labs/model/mpu";

const BASE = 0x2040;
const LINES = [0, 1, 2, 3, 4, 5, 6, 7];

export const pic8259Lab = modelLab({
  id: "8259-interrupt-controller",
  title: "The 8259 Interrupt Controller",
  description:
    "Connect eight devices to one INTR pin. Raise requests, mask lines, and follow the priority logic and the CALL that the 8259 sends to the 8085.",
  tags: ["8259", "pic", "interrupt", "priority", "icw", "ocw", "8085"],
  aim: "To follow a request through the 8259, and to find the vector address and the control words for an 8085 system.",
  theory: [
    "The 8085 has only one input for general interrupts, INTR, and it does not know which device has called. The **8259** collects eight request lines, IR0 to IR7, picks the most important one, and tells the processor where to jump.",
    "**Three registers** do the work, with one bit for each line:",
    "**IRR** (interrupt request register) remembers who has asked.",
    "**IMR** (interrupt mask register) blocks the lines whose bit is 1.",
    "**ISR** (in-service register) shows whose routine is running.",
    "**Priority.** After the initialisation IR0 is the highest and IR7 the lowest. This is the *fully nested* mode. A new request interrupts a running routine only if its line has a *higher* priority.",
    "**What the processor receives.** The 8259 raises INT. The 8085 answers with three $\\overline{INTA}$ pulses, and the 8259 sends one byte for each: CDH, the opcode of CALL, then the low byte and the high byte of the address:",
    "$$\\boxed{\\text{vector} = \\text{base} + \\text{interval} \\times n}$$",
    "The interval is 4 or 8 bytes. For IR3, base 2040H and interval 4:",
    "$$2040H + 4 \\times 3 = 204CH$$",
    "**Initialisation.** Two bytes are enough for a single 8259 with an 8085. ICW1 contains the address bits A7 to A5, and the base must fit to the interval:",
    "$$\\begin{array}{c|l} D_7 D_6 D_5 & A_7 A_6 A_5 \\\\ D_4 & 1 \\\\ D_3 & 0 = \\text{edge}, 1 = \\text{level} \\\\ D_2 & 1 = \\text{interval } 4 \\\\ D_1 & 1 = \\text{single } 8259 \\\\ D_0 & 0 = \\text{no ICW4} \\end{array}$$",
    "With an interval of 8, the bit A5 is supplied by the 8259 itself. ICW2 is the high byte of the address, here 20H.",
    "**Operation.** OCW1 is the mask, and it can be changed at any time. At the end of each service routine the program sends the command EOI, 20H. It clears the bit in ISR, so that lower lines get their turn.",
  ],
  tools: [
    ["8259", "Single, edge triggered, base address 2040H"],
    ["8085", "INTR enabled with EI"],
  ],
  controls: [
    { kind: "check", id: "ir1", label: "IR1 is requested", value: false },
    { kind: "check", id: "ir3", label: "IR3 is requested", value: false },
    { kind: "check", id: "ir6", label: "IR6 is requested", value: false },
    {
      kind: "choice",
      id: "mask",
      label: "Mask (OCW1)",
      options: [
        ["0", "00H: all open"],
        ["2", "02H: IR1 blocked"],
        ["8", "08H: IR3 blocked"],
        ["10", "0AH: IR1 and IR3 blocked"],
      ],
      value: "0",
    },
    {
      kind: "choice",
      id: "service",
      label: "Routine already running",
      options: [
        ["none", "none"],
        ["1", "IR1"],
        ["3", "IR3"],
        ["6", "IR6"],
      ],
      value: "none",
    },
    {
      kind: "choice",
      id: "interval",
      label: "Interval",
      options: [
        ["4", "4 bytes"],
        ["8", "8 bytes"],
      ],
      value: "4",
    },
  ],
  compute: (v) => {
    const irr = (v.ir1 ? 2 : 0) | (v.ir3 ? 8 : 0) | (v.ir6 ? 64 : 0);
    const imr = Number(v.mask);
    const running = v.service === "none" ? 8 : Number(v.service);
    const interval = Number(v.interval);
    const open = irr & ~imr;
    const top = LINES.find((n) => (open >> n) & 1);
    const served = top !== undefined && top < running ? top : undefined;
    const vector = served === undefined ? 0 : BASE + interval * served;
    const icw1 = interval === 4 ? (BASE & 0xe0) | 0x16 : (BASE & 0xc0) | 0x12;
    const y = (n: number) => 58 + n * 32;
    return {
      views: [
        {
          kind: "diagram",
          title:
            served !== undefined
              ? `IR${served} is passed on: CALL ${h4(vector)}`
              : top !== undefined
                ? `IR${top} must wait until IR${running} has finished`
                : irr
                  ? "Every request is masked"
                  : "No request",
          width: 680,
          height: 326,
          nodes: [
            words("h0", 45, 18, 80, "devices"),
            words("h1", 150, 18, 60, "IRR"),
            words("h2", 235, 18, 60, "IMR"),
            words("h3", 400, 18, 60, "ISR"),
            ...LINES.flatMap((n) => {
              const asked = !!((irr >> n) & 1);
              const masked = !!((imr >> n) & 1);
              return [
                box(`d${n}`, 45, y(n), 60, 26, `IR${n}`, on(asked)),
                box(`r${n}`, 150, y(n), 44, 26, asked ? "1" : "0", on(asked)),
                box(
                  `m${n}`,
                  235,
                  y(n),
                  44,
                  26,
                  masked ? "1" : "0",
                  masked ? "wrong" : undefined,
                ),
                box(
                  `s${n}`,
                  420,
                  y(n),
                  44,
                  26,
                  n === running ? "1" : "0",
                  n === running ? "amber" : undefined,
                ),
              ];
            }),
            box(
              "pr",
              330,
              170,
              70,
              250,
              "Priority\n\nIR0 first",
              on(top !== undefined),
            ),
            box(
              "cpu",
              600,
              170,
              130,
              250,
              served === undefined
                ? "8085\n\nprogram goes on"
                : `8085 receives\n\n${h2(0xcd)}\n${h2(vector)}\n${h2(vector >> 8)}\n\nCALL ${h4(vector)}`,
              served === undefined ? undefined : "done",
            ),
          ],
          edges: [
            ...LINES.flatMap((n) => {
              const asked = !!((irr >> n) & 1);
              const passed = !!((open >> n) & 1);
              return [
                wire(
                  `d${n}`,
                  `r${n}`,
                  [
                    [75, y(n)],
                    [128, y(n)],
                  ],
                  {
                    tone: on(asked),
                  },
                ),
                wire(
                  `r${n}`,
                  `m${n}`,
                  [
                    [172, y(n)],
                    [213, y(n)],
                  ],
                  {
                    tone: on(asked),
                  },
                ),
                wire(
                  `m${n}`,
                  "pr",
                  [
                    [257, y(n)],
                    [295, y(n)],
                  ],
                  {
                    tone: on(passed),
                  },
                ),
              ];
            }),
            wire(
              "s0",
              "pr",
              [
                [398, 170],
                [365, 170],
              ],
              {
                label: "",
                tone: running < 8 ? "amber" : undefined,
              },
            ),
            wire(
              "pr",
              "cpu",
              [
                [330, 295],
                [330, 314],
                [600, 314],
                [600, 295],
              ],
              {
                label: `INT = ${served === undefined ? 0 : 1}`,
                tone: on(served !== undefined),
              },
            ),
            wire(
              "cpu",
              "pr",
              [
                [600, 45],
                [600, 32],
                [330, 32],
                [330, 45],
              ],
              {
                label: bar("INTA"),
                tone: on(served !== undefined),
              },
            ),
          ],
        },
        {
          kind: "text",
          title: "Initialisation (ports 20H and 21H)",
          mono: true,
          lines: [
            { text: `MVI A,${h2(icw1)}   ; ICW1 = ${bin8(icw1)}` },
            { text: "OUT 20H" },
            {
              text: `MVI A,${h2(BASE >> 8)}   ; ICW2, high byte of the address`,
            },
            { text: "OUT 21H" },
            { text: `MVI A,${h2(imr)}   ; OCW1, the mask` },
            { text: "OUT 21H" },
            { text: "EI" },
          ],
        },
      ],
      readings: [
        {
          id: "served",
          label: "Passed on",
          value: served === undefined ? "none" : `IR${served}`,
        },
        {
          id: "vector",
          label: "Vector",
          value: served === undefined ? "—" : h4(vector),
        },
        { id: "irr", label: "IRR", value: h2(irr) },
        { id: "imr", label: "IMR", value: h2(imr) },
        { id: "icw1", label: "ICW1", value: h2(icw1) },
      ],
    };
  },
  steps: [
    {
      label: "One request",
      body: "IR3 is requested. Its bit in IRR is 1, nothing blocks it, and INT goes HIGH. The 8085 receives CDH, 4CH and 20H. That is CALL 204CH:\n$$2040H + 4 \\times 3 = 204CH$$",
      set: { ir3: true },
      expect: { served: "IR3", vector: "204CH", irr: "08H", icw1: "56H" },
    },
    {
      label: "Three requests",
      body: "Request IR1 and IR6 as well. IR1 has the smallest number and therefore the highest priority. The other two remain in IRR and wait.",
      set: { ir1: true, ir6: true },
      expect: { served: "IR1", vector: "2044H", irr: "4AH" },
    },
    {
      label: "Mask one line",
      body: "Choose the mask 02H. IR1 is blocked, and IR3 is the next one. The request of IR1 is not lost: it stays in IRR.",
      set: { mask: "2" },
      expect: { served: "IR3", imr: "02H", irr: "4AH" },
    },
    {
      label: "A routine is running",
      body: "Open all lines again and let the routine of IR3 run. IR1 has a higher priority, so it may interrupt this routine. This is called nesting.",
      set: { mask: "0", service: "3" },
      expect: { served: "IR1" },
    },
    {
      label: "A lower request must wait",
      body: "Take the requests of IR1 and IR3 away. Only IR6 is left. It is lower than the running IR3, so INT stays LOW. IR6 gets its turn after the EOI command of IR3.",
      set: { ir1: false, ir3: false },
      expect: { served: "none", irr: "40H" },
    },
    {
      label: "After EOI",
      body: "Set the running routine to *none*, as EOI does. IR6 is passed on at once:\n$$2040H + 4 \\times 6 = 2058H$$",
      set: { service: "none" },
      expect: { served: "IR6", vector: "2058H" },
    },
    {
      label: "A larger interval",
      body: "Choose an interval of 8 bytes. There is more room for each routine:\n$$2040H + 8 \\times 6 = 2070H$$\nICW1 changes to 0101 0010, or 52H.",
      set: { interval: "8" },
      expect: { vector: "2070H", icw1: "52H" },
    },
  ],
  observations: {
    paragraphs: ["Base address 2040H, all vectors."],
    table: {
      headers: ["Line", "Interval 4", "Interval 8"],
      rows: LINES.map((n) => [`IR${n}`, h4(BASE + 4 * n), h4(BASE + 8 * n)]),
    },
  },
  conclusion: [
    "The 8259 stores the requests in IRR, removes the masked ones, and passes on the line with the highest priority if no equal or higher routine is running. It then sends a complete CALL instruction to the 8085.",
    "EOI at the end of the routine is essential. Without it the bit in ISR stays 1, and all lower lines are blocked for ever.",
  ],
});
