import { modelLab } from "@/labs/model/model-lab";
import { bin8, box, h2, wire, words } from "@/labs/model/mpu";
import { type Signal, type Tone } from "@/labs/model/types";

type Colour = "red" | "yellow" | "green";
const BIT: Record<Colour, number> = { red: 0, yellow: 1, green: 2 };
const TONE: Record<Colour, Tone> = {
  red: "wrong",
  yellow: "amber",
  green: "done",
};
type Phase = { ns: Colour; ew: Colour; time: number };
export const PHASES: readonly Phase[] = [
  { ns: "green", ew: "red", time: 20 },
  { ns: "yellow", ew: "red", time: 4 },
  { ns: "red", ew: "red", time: 2 },
  { ns: "red", ew: "green", time: 20 },
  { ns: "red", ew: "yellow", time: 4 },
  { ns: "red", ew: "red", time: 2 },
];
export const byteOf = (p: Pick<Phase, "ns" | "ew">) =>
  (1 << BIT[p.ns]) | (1 << (BIT[p.ew] + 3));
const CYCLE = PHASES.reduce((sum, p) => sum + p.time, 0);

export const trafficLight8255Lab = modelLab({
  id: "8255-traffic-light",
  title: "Traffic Light Controller with the 8255",
  description:
    "Control the lamps of a crossing with one output port. Move through the cycle second by second and read the byte of each phase.",
  tags: ["8255", "traffic light", "output port", "sequence", "delay"],
  aim: "To control the six lamps of a crossing from port A of the 8255, and to find the byte and the time for each phase.",
  theory: [
    "A traffic light is a **sequence**: a fixed list of lamp patterns, each shown for a certain time. The processor only has to output one byte, wait, and go on to the next.",
    "**The lamps.** Both sides of a road show the same colour, so two groups are enough: north–south and east–west. One bit of port A controls each lamp:",
    "$$\\begin{array}{c|ccc} & \\text{red} & \\text{yellow} & \\text{green} \\\\ \\hline \\text{N–S} & PA0 & PA1 & PA2 \\\\ \\text{E–W} & PA3 & PA4 & PA5 \\end{array}$$",
    "A 1 switches a lamp on through a driver transistor. Port A is an output, so the control word is 80H.",
    "**Finding a byte.** For green in N–S and red in E–W, PA2 and PA3 are 1:",
    "$$\\boxed{0000\\,1100 = 0CH}$$",
    "**Safety.** Never may both roads be free at the same time. After each yellow phase *both* sides are red for 2 s. This gives the last cars time to leave the crossing.",
    "**The time of one cycle:**",
    "$$2 \\times (20 + 4 + 2) = 52\\text{ s}$$",
    "**The program** keeps the bytes and the times in a table. A delay routine of one second is called as often as the table says. To change the timing, only the table is changed, not the program.",
  ],
  tools: [
    ["8255", "Port A output, control word 80H"],
    ["Lamps", "Two groups of red, yellow and green"],
    ["Timing", "Green 20 s, yellow 4 s, all red 2 s"],
  ],
  controls: [
    {
      kind: "range",
      id: "time",
      label: "Time in the cycle",
      min: 0,
      max: CYCLE - 1,
      step: 1,
      unit: "s",
      value: 0,
    },
  ],
  compute: (v) => {
    const t = Number(v.time);
    let start = 0;
    let k = 0;
    while (t >= start + PHASES[k].time) start += PHASES[k++].time;
    const now = PHASES[k];
    const byte = byteOf(now);
    const lamps = (id: string, x: number, y: number, on: Colour) =>
      (["green", "yellow", "red"] as const).map((c, i) => ({
        id: `${id}-${c}`,
        x: x + (i - 1) * 40,
        y,
        w: 34,
        h: 34,
        shape: "circle" as const,
        label: c[0].toUpperCase(),
        tone: c === on ? TONE[c] : ("faint" as const),
      }));
    const road = (c: Colour) =>
      c === "green" ? "go" : c === "yellow" ? "clear the crossing" : "stop";
    const arm = (id: string, x: number, y: number, name: string, c: Colour) =>
      box(
        id,
        x,
        y,
        70,
        70,
        `${name}\n${c === "yellow" ? "clear" : road(c)}`,
        TONE[c],
      );
    const lampSignals: Signal[] = (["ns", "ew"] as const).flatMap((side) =>
      (["red", "yellow", "green"] as const).map((c): Signal => ({
        name: `${side === "ns" ? "N–S" : "E–W"} ${c}`,
        tone: TONE[c],
        levels: PHASES.map((p, i): [number, 0 | 1] => [
          i,
          p[side] === c ? 1 : 0,
        ]).filter(([i, l]) => !i || (PHASES[i - 1][side] === c ? 1 : 0) !== l),
      })),
    );
    return {
      views: [
        {
          kind: "diagram",
          title: `Port A = ${h2(byte)} = ${bin8(byte)}`,
          width: 680,
          height: 270,
          nodes: [
            box(
              "pa",
              80,
              135,
              110,
              170,
              `8255\nPort A\n\n${h2(byte)}`,
              "active",
            ),
            ...lamps("ns", 290, 90, now.ns),
            ...lamps("ew", 290, 190, now.ew),
            words("ns-t", 290, 55, 160, "north–south lamps"),
            words("ew-t", 290, 155, 160, "east–west lamps"),
            // the crossing
            arm("n", 535, 50, "N–S", now.ns),
            arm("s", 535, 220, "N–S", now.ns),
            arm("w", 450, 135, "E–W", now.ew),
            arm("e", 620, 135, "E–W", now.ew),
            words("x", 535, 135, 70, "crossing", "faint"),
          ],
          edges: [
            wire(
              "pa",
              "ns-green",
              [
                [135, 90],
                [231, 90],
              ],
              {
                label: `PA2–PA0 = ${bin8(byte).slice(5)}`,
                bus: true,
              },
            ),
            wire(
              "pa",
              "ew-green",
              [
                [135, 190],
                [231, 190],
              ],
              {
                label: `PA5–PA3 = ${bin8(byte).slice(2, 5)}`,
                bus: true,
              },
            ),
          ],
        },
        {
          kind: "timing",
          title: "The six phases (columns are not to scale)",
          columns: PHASES.map((p) => `${p.time} s`),
          signals: [
            {
              name: "Port A",
              bus: PHASES.map((p, i) => ({
                from: i,
                to: i + 1,
                label: h2(byteOf(p)),
              })),
            },
            ...lampSignals,
          ],
          cursor: k + (t - start + 0.5) / now.time,
        },
      ],
      readings: [
        { id: "byte", label: "Byte to port A", value: h2(byte) },
        { id: "phase", label: "Phase", value: `${k + 1} of 6` },
        {
          id: "left",
          label: "Time left in this phase",
          value: start + now.time - t,
          unit: "s",
        },
        { id: "ns", label: "North–south", value: road(now.ns) },
        { id: "ew", label: "East–west", value: road(now.ew) },
      ],
    };
  },
  steps: [
    {
      label: "Phase 1: north–south goes",
      body: "At the beginning PA2 and PA3 are 1: green for N–S and red for E–W. The byte is 0000 1100, or 0CH.",
      expect: { byte: "0CH", left: 20, ns: "go", ew: "stop" },
    },
    {
      label: "Phase 2: yellow",
      body: "Move to 20 s. N–S turns yellow, so PA2 goes to 0 and PA1 to 1. E–W is still red. The byte is 0AH.",
      set: { time: 20 },
      expect: { byte: "0AH", left: 4, ew: "stop" },
    },
    {
      label: "Phase 3: all red",
      body: "Move to 24 s. Both sides are red for 2 s, and the byte is 0000 1001, or 09H. The crossing becomes empty.",
      set: { time: 24 },
      expect: { byte: "09H", ns: "stop", ew: "stop" },
    },
    {
      label: "Phase 4: east–west goes",
      body: "Move to 26 s. PA5 and PA0 are 1, and the byte is 0010 0001, or 21H.",
      set: { time: 26 },
      expect: { byte: "21H", ns: "stop", ew: "go", left: 20 },
    },
    {
      label: "Phase 5: yellow again",
      body: "Move to 46 s. E–W is yellow, and the byte is 0001 0001, or 11H.",
      set: { time: 46 },
      expect: { byte: "11H", phase: "5 of 6" },
    },
    {
      label: "Phase 6 and back",
      body: "Move to 51 s, the last second of the cycle. Both sides are red again. One second later the program starts again from the top of the table.",
      set: { time: 51 },
      expect: { byte: "09H", left: 1 },
    },
  ],
  observations: {
    paragraphs: ["The table is the heart of the program:"],
    table: {
      headers: ["Phase", "N–S", "E–W", "Port A", "Time"],
      rows: PHASES.map((p, i) => [
        i + 1,
        p.ns,
        p.ew,
        h2(byteOf(p)),
        `${p.time} s`,
      ]),
    },
  },
  conclusion: [
    "Six bytes, sent to port A one after another with the right delays, control the whole crossing. One cycle takes 52 s.",
    "In no phase is one side green or yellow while the other is not red. This can be checked directly in the table.",
  ],
});
