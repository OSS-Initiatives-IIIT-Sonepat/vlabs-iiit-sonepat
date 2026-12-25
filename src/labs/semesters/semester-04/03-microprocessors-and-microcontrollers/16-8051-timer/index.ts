import { modelLab } from "@/labs/model/model-lab";
import { box, h2, h4, on, wire } from "@/labs/model/mpu";

/** Timer 0 of the 8051: machine cycles, and the value to load. */
export function timerSetup(delayUs: number, crystalMhz: number, mode: 1 | 2) {
  const size = mode === 1 ? 65536 : 256;
  const cycle = 12 / crystalMhz;
  const cycles = Math.round(delayUs / cycle);
  const fits = cycles >= 1 && cycles <= size;
  return { size, cycle, cycles, fits, load: fits ? (size - cycles) % size : 0 };
}

export const timer8051Lab = modelLab({
  id: "8051-timer",
  title: "Timers of the 8051 Microcontroller",
  description:
    "Find the reload value for a delay, load timer 0, and watch it count up until the overflow flag is set.",
  tags: ["8051", "timer", "tmod", "tcon", "th0", "tl0", "microcontroller"],
  aim: "To make exact delays with timer 0 of the 8051 in mode 1 and in mode 2, and to calculate the values for TH0 and TL0.",
  theory: [
    "A **microcontroller** is a whole small computer on one chip. Besides the processor, the 8051 contains 4 KB of program memory, 128 bytes of RAM, four 8-bit ports, a serial port and two timers. No 8255 and no 8254 are needed.",
    "**The clock of the timers.** The 8051 divides the crystal frequency by 12. The result is one *machine cycle*, and the timer counts one step in each:",
    "$$\\boxed{t_{cycle} = \\frac{12}{f_{crystal}}}$$",
    "$$\\frac{12}{12\\text{ MHz}} = 1\\ \\mu\\text{s}$$",
    "**It counts up.** The 8254 counts down to zero. The 8051 counts *up* and sets the flag TF0 when it overflows from the highest value to zero. For a delay of $N$ cycles, load the distance to the overflow.",
    "**Mode 1: 16 bits,** TH0 and TL0 together:",
    "$$\\boxed{\\text{TH0 TL0} = 65\\,536 - N}$$",
    "For 50 ms with a 12 MHz crystal, $N = 50\\,000$:",
    "$$65\\,536 - 50\\,000 = 15\\,536 = 3CB0H$$",
    "So TH0 = 3CH and TL0 = B0H. The program must load them again after each overflow.",
    "**Mode 2: 8 bits with automatic reload.** TL0 counts, and TH0 keeps the start value. At each overflow the hardware copies TH0 into TL0. The longest delay is only 256 cycles, but it repeats exactly.",
    "$$\\text{TH0} = 256 - N$$",
    "**The registers.** TMOD selects the mode: 01H for timer 0 in mode 1, 02H for mode 2. The bit TR0 starts the timer, and TF0 reports the overflow. The program clears TF0 when it polls the flag.",
    "**Why 11.0592 MHz?** This odd crystal value gives exact baud rates for the serial port, for example 9600 baud.",
  ],
  tools: [
    ["8051", "Timer 0, internal clock"],
    ["Crystal", "12 MHz or 11.0592 MHz"],
    ["Registers", "TMOD, TH0, TL0, TR0, TF0"],
  ],
  controls: [
    {
      kind: "choice",
      id: "mode",
      label: "Mode of timer 0",
      options: [
        ["1", "Mode 1: 16 bits"],
        ["2", "Mode 2: 8 bits, auto-reload"],
      ],
      value: "1",
    },
    {
      kind: "choice",
      id: "crystal",
      label: "Crystal",
      options: [
        ["12", "12 MHz"],
        ["11.0592", "11.0592 MHz"],
      ],
      value: "12",
    },
    {
      kind: "choice",
      id: "delay",
      label: "Delay",
      options: [
        ["100", "100 µs"],
        ["250", "250 µs"],
        ["1000", "1 ms"],
        ["10000", "10 ms"],
        ["50000", "50 ms"],
        ["100000", "100 ms"],
      ],
      value: "50000",
    },
    {
      kind: "range",
      id: "run",
      label: "Part of the delay that has passed",
      min: 0,
      max: 100,
      step: 10,
      unit: "%",
      value: 0,
    },
  ],
  compute: (v) => {
    const mode = v.mode === "2" ? 2 : 1;
    const crystal = Number(v.crystal);
    const s = timerSetup(Number(v.delay), crystal, mode);
    const run = Number(v.run) / 100;
    const counted = Math.floor(s.cycles * run);
    const over = s.fits && run === 1;
    // after the overflow mode 1 stands at 0, mode 2 has loaded itself again
    const value = !s.fits
      ? 0
      : over
        ? mode === 1
          ? 0
          : s.load
        : s.load + counted;
    const running = s.fits && run > 0;
    const th = mode === 1 ? value >> 8 : s.load;
    const tl = value & 0xff;
    const reload = s.fits ? (mode === 1 ? h4(s.load) : h2(s.load)) : "—";
    return {
      views: [
        {
          kind: "diagram",
          title: !s.fits
            ? `${s.cycles} cycles do not fit into ${mode === 1 ? "16" : "8"} bits`
            : over
              ? "Overflow: TF0 = 1, the delay is over"
              : running
                ? "TR0 = 1: the timer counts up"
                : "Loaded, but not started",
          width: 680,
          height: mode === 1 ? 116 : 200,
          nodes: [
            box("osc", 60, 70, 96, 56, `Crystal\n${crystal} MHz`),
            box("div", 185, 70, 80, 56, "÷ 12"),
            box(
              "tr",
              315,
              70,
              90,
              56,
              `TR0 = ${running ? 1 : 0}\n${running ? "runs" : "stopped"}`,
              running ? "done" : "faint",
            ),
            ...(mode === 1
              ? [
                  box(
                    "tl",
                    440,
                    70,
                    80,
                    56,
                    `TL0\n${s.fits ? h2(tl) : "—"}`,
                    on(running),
                  ),
                  box(
                    "th",
                    545,
                    70,
                    80,
                    56,
                    `TH0\n${s.fits ? h2(th) : "—"}`,
                    on(running),
                  ),
                ]
              : [
                  box(
                    "tl",
                    490,
                    70,
                    120,
                    56,
                    `TL0 counts\n${s.fits ? h2(tl) : "—"}`,
                    on(running),
                  ),
                  box(
                    "th",
                    490,
                    160,
                    120,
                    50,
                    `TH0 keeps\n${s.fits ? h2(th) : "—"}`,
                    over ? "active" : undefined,
                  ),
                ]),
            box(
              "tf",
              638,
              70,
              60,
              56,
              `TF0\n${over ? 1 : 0}`,
              over ? "done" : !s.fits ? "wrong" : undefined,
            ),
          ],
          edges: [
            wire("osc", "div", [
              [108, 70],
              [145, 70],
            ]),
            wire(
              "div",
              "tr",
              [
                [225, 70],
                [270, 70],
              ],
              {
                label: `${s.cycle.toFixed(3).replace(/\.?0+$/, "")} µs`,
              },
            ),
            wire(
              "tr",
              "tl",
              [
                [360, 70],
                [mode === 1 ? 400 : 430, 70],
              ],
              {
                tone: on(running),
              },
            ),
            ...(mode === 1
              ? [
                  wire(
                    "tl",
                    "th",
                    [
                      [480, 70],
                      [505, 70],
                    ],
                    { tone: on(running) },
                  ),
                  wire(
                    "th",
                    "tf",
                    [
                      [585, 70],
                      [608, 70],
                    ],
                    { tone: on(over) },
                  ),
                ]
              : [
                  wire(
                    "tl",
                    "tf",
                    [
                      [550, 70],
                      [608, 70],
                    ],
                    { tone: on(over) },
                  ),
                  wire(
                    "th",
                    "tl",
                    [
                      [490, 135],
                      [490, 98],
                    ],
                    {
                      tone: on(over),
                    },
                  ),
                ]),
            ...(mode === 2
              ? [
                  wire(
                    "tf",
                    "th",
                    [
                      [638, 98],
                      [638, 160],
                      [550, 160],
                    ],
                    {
                      label: "reload",
                      tone: on(over),
                      dashed: true,
                    },
                  ),
                ]
              : []),
          ],
        },
        {
          kind: "text",
          title: "Program",
          mono: true,
          lines: [
            { text: `      MOV TMOD,#${mode === 1 ? "01H" : "02H"}` },
            {
              text: `      MOV TH0,#${s.fits ? hash(mode === 1 ? s.load >> 8 : s.load) : "?"}`,
            },
            { text: `      MOV TL0,#${s.fits ? hash(s.load & 0xff) : "?"}` },
            {
              text: "      SETB TR0        ; start",
              tone: s.fits && run === 0 ? "active" : undefined,
            },
            {
              text: "WAIT: JNB TF0,WAIT    ; until the overflow",
              tone: running && !over ? "active" : undefined,
            },
            { text: "      CLR TF0", tone: over ? "active" : undefined },
          ],
        },
      ],
      readings: [
        {
          id: "cycle",
          label: "Machine cycle",
          value: s.cycle,
          unit: "µs",
          digits: 3,
        },
        { id: "cycles", label: "Cycles needed", value: String(s.cycles) },
        {
          id: "load",
          label: mode === 1 ? "TH0 TL0" : "TH0 = TL0",
          value: reload,
        },
        { id: "now", label: "Count now", value: s.fits ? h4(value) : "—" },
        { id: "tf", label: "TF0", value: over ? "1" : "0" },
        {
          id: "max",
          label: "Longest delay",
          value: (s.size * s.cycle) / 1000,
          unit: "ms",
        },
      ],
    };
  },
  steps: [
    {
      label: "Calculate the reload value",
      body: "A delay of 50 ms is wanted, and the crystal has 12 MHz. One cycle is 1 µs, so 50 000 cycles are needed:\n$$65\\,536 - 50\\,000 = 15\\,536 = 3CB0H$$\nTH0 gets 3CH and TL0 gets B0H.",
      expect: { cycles: "50000", load: "3CB0H", tf: "0" },
    },
    {
      label: "Let it run",
      body: "Move the slider to 50 %. TR0 is 1, and the count has grown by 25 000 to 9E58H. The timer counts up, not down.",
      set: { run: 50 },
      expect: { now: "9E58H", tf: "0" },
    },
    {
      label: "Overflow",
      body: "Move the slider to 100 %. The count has gone from FFFFH to 0000H, and TF0 is 1. The program leaves the loop, clears TF0, and has to load TH0 and TL0 again for the next delay.",
      set: { run: 100 },
      expect: { now: "0000H", tf: "1" },
    },
    {
      label: "Change the crystal",
      body: "Choose 11.0592 MHz. One cycle is now 1.085 µs, and 46 080 cycles make 50 ms:\n$$65\\,536 - 46\\,080 = 19\\,456 = 4C00H$$",
      set: { crystal: "11.0592", run: 0 },
      expect: { cycle: 1.085, cycles: "46080", load: "4C00H" },
    },
    {
      label: "Too long",
      body: "Go back to 12 MHz and ask for 100 ms. The timer can count 65 536 cycles at most, or 65.5 ms. For a longer delay, repeat a shorter one: 100 ms is two times 50 ms.",
      set: { crystal: "12", delay: "100000" },
      expect: { load: "—", max: 65.536 },
    },
    {
      label: "Automatic reload",
      body: "Choose mode 2 and 250 µs. TH0 and TL0 both get\n$$256 - 250 = 6 = 06H$$",
      set: { mode: "2", delay: "250" },
      expect: { load: "06H", max: 0.256 },
    },
    {
      label: "The overflow in mode 2",
      body: "Move the slider to 100 %. TF0 is 1, and TL0 is already 06H again. The hardware has copied TH0 into TL0, and the next 250 µs have begun without any help from the program.",
      set: { run: 100 },
      expect: { now: "0006H", tf: "1" },
    },
  ],
  observations: {
    paragraphs: ["Reload values of timer 0:"],
    table: {
      headers: ["Mode", "Crystal", "Delay", "Cycles", "Reload"],
      rows: (
        [
          [1, 12, 1000],
          [1, 12, 10000],
          [1, 12, 50000],
          [1, 11.0592, 50000],
          [2, 12, 100],
          [2, 12, 250],
        ] as const
      ).map(([m, c, d]) => {
        const s = timerSetup(d, c, m);
        return [
          m,
          `${c} MHz`,
          d < 1000 ? `${d} µs` : `${d / 1000} ms`,
          s.cycles,
          m === 1 ? h4(s.load) : h2(s.load),
        ];
      }),
    },
  },
  conclusion: [
    "The timer of the 8051 counts machine cycles of 12 crystal periods upwards and sets TF0 at the overflow. The start value is 65 536 minus the number of cycles in mode 1, and 256 minus this number in mode 2.",
    "Mode 1 gives long single delays. Mode 2 gives short delays that repeat exactly, because the hardware loads the start value itself.",
  ],
});

/** Assembler numbers that begin with a letter need a leading zero. */
function hash(n: number) {
  const s = h2(n);
  return /^[A-F]/.test(s) ? `0${s}` : s;
}
