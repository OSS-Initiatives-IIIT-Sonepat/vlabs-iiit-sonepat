import { modelLab } from "@/labs/model/model-lab";
import { add, convolve, peak, range, sum } from "@/labs/model/signals";
import { stemPlot, stems } from "@/labs/model/views";

const INPUTS: Record<string, [string, number[]]> = {
  impulse: ["Impulse {1}", [1]],
  pulse: ["Pulse {1, 1, 1, 1}", [1, 1, 1, 1]],
  ramp: ["Ramp {1, 2, 3}", [1, 2, 3]],
  alternate: ["Alternating {1, −1, 1, −1}", [1, -1, 1, -1]],
};
const SYSTEMS: Record<string, [string, number[]]> = {
  average: ["Average {0.5, 0.5}", [0.5, 0.5]],
  difference: ["Difference {1, −1}", [1, -1]],
  decay: ["Decay {1, 0.5, 0.25}", [1, 0.5, 0.25]],
  delay: ["Delay by 2 {0, 0, 1}", [0, 0, 1]],
};
const names = (of: Record<string, [string, number[]]>) =>
  Object.entries(of).map(([k, [label]]) => [k, label] as const);

export const convolutionSystemsLab = modelLab({
  id: "convolution-series-parallel",
  title: "Convolution: Series and Parallel Systems",
  description:
    "Convolve an input with two impulse responses joined in series or in parallel, and show that one equivalent impulse response gives the same output.",
  tags: [
    "convolution",
    "impulse response",
    "cascade",
    "parallel systems",
    "lti",
  ],
  aim: "To find the output of two LTI systems in series and in parallel by convolution, and to replace each pair by one equivalent system.",
  theory: [
    "The output of an LTI system is the convolution of the input with its impulse response: $$y[n] = x[n] * h[n] = \\sum_k x[k]\\,h[n-k]$$ Each input sample starts a scaled and shifted copy of $h$; the output is the sum of the copies. If $x$ has $L$ samples and $h$ has $M$, the output has $L + M - 1$.",
    "**In series**, the output of the first system feeds the second. Convolution is associative, so $$y = (x * h_1) * h_2 = x * (h_1 * h_2)$$ The pair acts as one system with $h = h_1 * h_2$. Convolution is also commutative, so the order of the two does not matter.",
    "**In parallel**, both systems get the same input and their outputs are added. Convolution distributes over addition: $$y = x * h_1 + x * h_2 = x * (h_1 + h_2)$$ The pair acts as one system with $h = h_1 + h_2$.",
    "A quick check: the sum of the output samples equals the sum of the input samples times the sum of the samples of $h$.",
  ],
  tools: [
    ["Input sequences", "Impulse, pulse, ramp and alternating signs"],
    ["Impulse responses", "Average, difference, decay and delay"],
    ["Connection", "Series or parallel"],
    ["Comparator", "Largest difference between the two routes"],
  ],
  controls: [
    {
      kind: "choice",
      id: "x",
      label: "Input x[n]",
      options: names(INPUTS),
      value: "pulse",
    },
    {
      kind: "choice",
      id: "h1",
      label: "First system h₁[n]",
      options: names(SYSTEMS),
      value: "average",
    },
    {
      kind: "choice",
      id: "h2",
      label: "Second system h₂[n]",
      options: names(SYSTEMS),
      value: "difference",
    },
    {
      kind: "choice",
      id: "join",
      label: "Connection",
      options: [
        ["series", "Series"],
        ["parallel", "Parallel"],
      ],
      value: "series",
    },
  ],
  compute: (v) => {
    const x = INPUTS[String(v.x)][1];
    const h1 = SYSTEMS[String(v.h1)][1];
    const h2 = SYSTEMS[String(v.h2)][1];
    const series = v.join === "series";
    const h = series ? convolve(h1, h2) : add(h1, h2);
    const route = series
      ? convolve(convolve(x, h1), h2)
      : add(convolve(x, h1), convolve(x, h2));
    const y = convolve(x, h);
    const box = (id: string, bx: number, by: number, label: string) =>
      ({ id, x: bx, y: by, w: 110, h: 40, shape: "box", label }) as const;
    const dot = (id: string, bx: number, label: string) =>
      ({ id, x: bx, y: 65, w: 46, h: 30, shape: "text", label }) as const;
    return {
      views: [
        {
          kind: "diagram",
          title: series ? "Connected in series" : "Connected in parallel",
          width: 640,
          height: 130,
          nodes: series
            ? [
                dot("x", 40, "x[n]"),
                box("h1", 210, 65, "h₁[n]"),
                box("h2", 420, 65, "h₂[n]"),
                dot("y", 600, "y[n]"),
              ]
            : [
                dot("x", 40, "x[n]"),
                box("h1", 290, 30, "h₁[n]"),
                box("h2", 290, 100, "h₂[n]"),
                {
                  id: "add",
                  x: 470,
                  y: 65,
                  w: 30,
                  h: 30,
                  shape: "circle",
                  label: "+",
                },
                dot("y", 600, "y[n]"),
              ],
          edges: series
            ? [
                { from: "x", to: "h1" },
                { from: "h1", to: "h2" },
                { from: "h2", to: "y" },
              ]
            : [
                {
                  from: "x",
                  to: "h1",
                  via: [
                    [120, 65],
                    [120, 30],
                  ],
                },
                {
                  from: "x",
                  to: "h2",
                  via: [
                    [120, 65],
                    [120, 100],
                  ],
                },
                { from: "h1", to: "add", via: [[470, 30]] },
                { from: "h2", to: "add", via: [[470, 100]] },
                { from: "add", to: "y" },
              ],
        },
        stemPlot(
          "Input x[n]",
          [{ ...stems("x", x), color: 1 }],
          "x[n]",
          "n",
          150,
        ),
        stemPlot(
          series ? "Equivalent h[n] = h₁ * h₂" : "Equivalent h[n] = h₁ + h₂",
          [{ ...stems("h", h), color: 2 }],
          "h[n]",
          "n",
          150,
        ),
        stemPlot(
          "Output y[n]",
          [{ ...stems("y", y), color: 3 }],
          "y[n]",
          "n",
          160,
        ),
        {
          kind: "table",
          title: "Output by the two routes",
          headers: ["n", ...y.map((_, n) => String(n))],
          rows: [
            [
              "through both systems",
              ...range(y.length).map((n) => route[n] ?? 0),
            ],
            ["through h[n]", ...y],
          ],
        },
      ],
      readings: [
        { id: "length", label: "Length of y", value: y.length },
        {
          id: "diff",
          label: "Routes differ by",
          value: peak(range(y.length).map((n) => y[n] - (route[n] ?? 0))),
        },
        { id: "sums", label: "Σx · Σh", value: sum(x) * sum(h) },
        { id: "sumy", label: "Σy", value: sum(y) },
        { id: "y1", label: "y[1]", value: y[1] ?? 0 },
      ],
    };
  },
  steps: [
    {
      label: "Find h with an impulse",
      body: "Put a single 1 through the average and the difference in series. The output is the equivalent impulse response itself: {0.5, 0, −0.5}.",
      set: { x: "impulse", h1: "average", h2: "difference", join: "series" },
      expect: { length: 3, y1: 0, diff: 0 },
    },
    {
      label: "Send a pulse through",
      body: "Choose the four-sample pulse. The output has 4 + 3 − 1 = 6 samples: {0.5, 0.5, 0, 0, −0.5, −0.5}. Both routes in the table give the same numbers.",
      set: { x: "pulse" },
      expect: { length: 6, y1: 0.5, sumy: 0, diff: 0 },
    },
    {
      label: "Exchange the two systems",
      body: "Put the difference first and the average second. Nothing changes in the output, because h₁ * h₂ = h₂ * h₁.",
      set: { h1: "difference", h2: "average" },
      expect: { length: 6, y1: 0.5, sumy: 0, diff: 0 },
    },
    {
      label: "Connect them in parallel",
      body: "Choose Parallel. Now the impulse responses add: h = {1.5, −0.5}. The output is {1.5, 1, 1, 1, −0.5}, five samples whose sum is 4.",
      set: { join: "parallel" },
      expect: { length: 5, y1: 1, sums: 4, sumy: 4, diff: 0 },
    },
    {
      label: "Use a ramp and the decay",
      body: "Choose the ramp {1, 2, 3}, and put the decay and the delay in series. The output is the ramp smeared by the decay and moved two samples later: {0, 0, 1, 2.5, 4.25, 2, 0.75}. Its sum is 6 × 1.75 = 10.5.",
      set: { x: "ramp", h1: "decay", h2: "delay", join: "series" },
      expect: { length: 7, y1: 0, sums: 10.5, sumy: 10.5, diff: 0 },
    },
  ],
  observations: {
    paragraphs: ["The two routes agree in every case."],
    table: {
      headers: ["Connection", "Equivalent h[n]", "Output y[n]"],
      rows: [
        [
          "Average, difference in series; pulse",
          "{0.5, 0, −0.5}",
          "{0.5, 0.5, 0, 0, −0.5, −0.5}",
        ],
        [
          "Difference, average in parallel; pulse",
          "{1.5, −0.5}",
          "{1.5, 1, 1, 1, −0.5}",
        ],
        [
          "Decay, delay in series; ramp",
          "{0, 0, 1, 0.5, 0.25}",
          "{0, 0, 1, 2.5, 4.25, 2, 0.75}",
        ],
      ],
    },
  },
  conclusion: [
    "Two LTI systems in series act as one whose impulse response is the convolution of the two, in either order.",
    "Two in parallel act as one whose impulse response is their sum.",
  ],
});
