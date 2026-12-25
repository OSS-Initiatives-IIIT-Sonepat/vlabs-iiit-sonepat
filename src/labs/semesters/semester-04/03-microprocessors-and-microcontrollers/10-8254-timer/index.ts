import { modelLab } from "@/labs/model/model-lab";
import { h2 } from "@/labs/model/mpu";
import { type Signal } from "@/labs/model/types";

type Level = [number, 0 | 1];
const MODES = [
  "Mode 0: interrupt on terminal count",
  "Mode 1: one-shot",
  "Mode 2: rate generator",
  "Mode 3: square wave",
  "Mode 4: software strobe",
  "Mode 5: hardware strobe",
];

/** OUT of the 8254. Time 0 is the write of the count; the clock pulse that
    ends at time 1 loads the counter. Column k then shows N − k + 1. */
export function outOf(mode: number, N: number, columns: number): Level[] {
  if (mode === 0)
    return [
      [0, 0],
      [N + 1, 1],
    ];
  if (mode === 1)
    return [
      [0, 1],
      [1, 0],
      [N + 1, 1],
    ];
  if (mode >= 4)
    return [
      [0, 1],
      [N + 1, 0],
      [N + 2, 1],
    ];
  const out: Level[] = [[0, 1]];
  // LOW for the last clock of each period, or for its second half
  const high = mode === 2 ? N - 1 : Math.ceil(N / 2);
  for (let t = 1; t < columns; t += N) out.push([t + high, 0], [t + N, 1]);
  return out.filter(([t]) => t < columns);
}

export const timer8254Lab = modelLab({
  id: "8254-timer",
  title: "The 8254 Programmable Timer and Its Six Modes",
  description:
    "Load a count, choose a mode and see the output pulse by pulse. Use it to make delays, square waves and strobes.",
  tags: ["8253", "8254", "timer", "counter", "square wave", "one-shot"],
  aim: "To compare the six modes of the 8254 timer and to calculate the count for a given delay or frequency.",
  theory: [
    "A delay loop keeps the processor busy with nothing. The **8254** counts instead of it. It contains three independent 16-bit down-counters, each with a clock input CLK, an input GATE and an output OUT.",
    "**How it is used.** Write a control word, then write the count $N$, and the counter does the rest. The older 8253 is programmed in the same way.",
    "**The control word:**",
    "$$\\begin{array}{c|l} D_7 D_6 & \\text{number of the counter} \\\\ D_5 D_4 & 11 = \\text{low byte, then high byte} \\\\ D_3 D_2 D_1 & \\text{mode} \\\\ D_0 & 0 = \\text{binary}, 1 = \\text{BCD} \\end{array}$$",
    "For counter 0 with two bytes in binary, the word is $30H + 2 \\times \\text{mode}$.",
    "**The modes in one line each:**",
    "**0:** OUT goes HIGH when the count has reached zero. Good for a delay.",
    "**1:** a trigger at GATE makes OUT LOW for exactly $N$ clocks.",
    "**2:** OUT is LOW for one clock in every $N$. Good as a frequency divider.",
    "**3:** OUT is a square wave with a period of $N$ clocks.",
    "**4 and 5:** OUT gives a single LOW pulse of one clock after the count. Mode 4 starts when the count is written, mode 5 with a trigger at GATE.",
    "**Calculation for modes 2 and 3:**",
    "$$\\boxed{f_{OUT} = \\frac{f_{CLK}}{N}}$$",
    "To get 1 kHz from a 2 MHz clock:",
    "$$N = \\frac{2\\,000\\,000}{1000} = 2000 = 07D0H$$",
    "**One more clock.** The first clock pulse after the write only *loads* the counter. In mode 0 the output therefore rises $N + 1$ clocks after the write.",
    "**Odd counts in mode 3.** The HIGH part is one clock longer than the LOW part: $(N+1)/2$ and $(N-1)/2$.",
  ],
  tools: [
    ["8254", "Counter 0, binary, two bytes"],
    ["Clock", "1 MHz or 2 MHz"],
    ["GATE", "HIGH, or a trigger pulse in modes 1 and 5"],
  ],
  controls: [
    {
      kind: "choice",
      id: "mode",
      label: "Mode",
      options: MODES.map((m, i) => [String(i), m] as const),
      value: "0",
    },
    {
      kind: "range",
      id: "n",
      label: "Count N",
      min: 2,
      max: 6,
      step: 1,
      value: 4,
    },
    {
      kind: "choice",
      id: "clock",
      label: "Clock",
      options: [
        ["1", "1 MHz"],
        ["2", "2 MHz"],
      ],
      value: "1",
    },
  ],
  compute: (v) => {
    const mode = Number(v.mode);
    const N = Number(v.n);
    const f = Number(v.clock);
    const repeats = mode === 2 || mode === 3;
    const triggered = mode === 1 || mode === 5;
    const columns = repeats ? 2 * N + 1 : N + 4;
    const label = (k: number) =>
      repeats
        ? mode === 2
          ? String(N - ((k - 1) % N))
          : String(((k - 1) % N) + 1)
        : String(N - k + 1);
    const last = repeats ? columns - 1 : N + 1;
    const signals: Signal[] = [
      {
        name: "CLK",
        levels: Array.from({ length: columns }, (_, i): Level[] => [
          [i, 0],
          [i + 0.5, 1],
        ]).flat(),
      },
      {
        name: "GATE",
        levels: triggered
          ? [
              [0, 0],
              [0.25, 1],
              [1.25, 0],
            ]
          : [[0, 1]],
      },
      {
        name: mode === 3 ? "clock no." : "count",
        bus: Array.from({ length: last }, (_, i) => ({
          from: i + 1,
          to: i + 2,
          label: label(i + 1),
        })),
      },
      { name: "OUT", tone: "active", levels: outOf(mode, N, columns) },
    ];
    const lowClocks =
      mode === 1 ? N : mode === 0 ? N + 1 : mode === 3 ? Math.floor(N / 2) : 1;
    return {
      views: [
        {
          kind: "timing",
          title: `${MODES[mode]}, N = ${N}. ${triggered ? "GATE triggers in the first column" : "The count is written in the first column"}`,
          columns: Array.from({ length: columns }, (_, i) =>
            i ? String(i) : "start",
          ),
          signals,
        },
        {
          kind: "text",
          title: "Program for counter 0 (ports 40H and 43H)",
          mono: true,
          lines: [
            {
              text: `MVI A,${h2(0x30 + 2 * mode)}   ; counter 0, two bytes, mode ${mode}`,
            },
            { text: "OUT 43H     ; control register" },
            { text: `MVI A,${h2(N)}   ; low byte of N` },
            { text: "OUT 40H" },
            { text: "MVI A,00H   ; high byte of N" },
            { text: "OUT 40H     ; the count is complete" },
          ],
        },
      ],
      readings: [
        { id: "word", label: "Control word", value: h2(0x30 + 2 * mode) },
        {
          id: "low",
          label: repeats ? "OUT is LOW in each period" : "OUT is LOW for",
          value: lowClocks,
          unit: lowClocks === 1 ? "clock" : "clocks",
        },
        {
          id: "time",
          label: repeats ? "Period" : mode === 1 ? "Pulse" : "Delay",
          value: (repeats || mode === 1 ? N : N + 1) / f,
          unit: "µs",
        },
        repeats
          ? {
              id: "f",
              label: "Output frequency",
              value: (1000 * f) / N,
              unit: "kHz",
            }
          : { id: "f", label: "Output frequency", value: "single event" },
      ],
    };
  },
  steps: [
    {
      label: "A delay with mode 0",
      body: "The count is 4. OUT goes LOW at once. The first clock loads the counter, and then it counts 4, 3, 2, 1, 0. At 0, OUT goes HIGH and stays there.\nThis edge can interrupt the processor. It comes after\n$$N + 1 = 5 \\text{ clocks}$$",
      expect: { word: "30H", time: 5, low: 5 },
    },
    {
      label: "A pulse with mode 1",
      body: "Choose mode 1. Nothing happens until GATE goes HIGH. The next clock starts the pulse, and OUT is LOW for exactly 4 clocks, like a monostable multivibrator.",
      set: { mode: "1" },
      expect: { word: "32H", low: 4, time: 4 },
    },
    {
      label: "Divide a frequency with mode 2",
      body: "Choose mode 2. OUT is LOW only while the count is 1, and then the counter loads itself again:\n$$f_{OUT} = \\frac{1\\text{ MHz}}{4} = 250\\text{ kHz}$$",
      set: { mode: "2" },
      expect: { word: "34H", low: 1, f: 250 },
    },
    {
      label: "A square wave with mode 3",
      body: "Choose mode 3. The frequency is the same as before, but OUT is now HIGH for 2 clocks and LOW for 2 clocks. The row *clock no.* numbers the clocks of each period.",
      set: { mode: "3" },
      expect: { word: "36H", low: 2, f: 250 },
    },
    {
      label: "An odd count",
      body: "Set N to 5. Five clocks cannot be halved, so OUT is HIGH for 3 and LOW for 2 clocks. For a symmetrical wave, use an even count.",
      set: { n: 5 },
      expect: { low: 2, f: 200 },
    },
    {
      label: "A strobe with mode 4",
      body: "Choose mode 4 with N = 4. OUT is HIGH and goes LOW for just one clock when the count reaches 0.",
      set: { mode: "4", n: 4 },
      expect: { word: "38H", low: 1, time: 5 },
    },
    {
      label: "The same with a trigger",
      body: "Choose mode 5. The pulse looks the same, but the counter waits for the rising edge at GATE. Hardware, not the program, decides when to begin.",
      set: { mode: "5" },
      expect: { word: "3AH", low: 1 },
    },
  ],
  observations: {
    paragraphs: ["N = 4, clock 1 MHz."],
    table: {
      headers: ["Mode", "Control word", "OUT", "Starts with"],
      rows: [
        [0, "30H", "HIGH after 5 clocks", "count written"],
        [1, "32H", "LOW for 4 clocks", "GATE edge"],
        [2, "34H", "LOW for 1 clock in 4", "count written"],
        [3, "36H", "2 HIGH, 2 LOW", "count written"],
        [4, "38H", "LOW for 1 clock, once", "count written"],
        [5, "3AH", "LOW for 1 clock, once", "GATE edge"],
      ],
    },
  },
  conclusion: [
    "The 8254 counts clock pulses without help from the processor. Mode 0 gives a delay, mode 1 a pulse, mode 2 divides a frequency, mode 3 gives a square wave, and modes 4 and 5 give a short strobe.",
    "In modes 2 and 3 the output frequency is the clock frequency divided by the count.",
  ],
});
