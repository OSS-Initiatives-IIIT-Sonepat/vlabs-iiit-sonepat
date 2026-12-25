import { modelLab } from "@/labs/model/model-lab";
import { range } from "@/labs/model/signals";
import { stemPlot, stems } from "@/labs/model/views";

type Signal = (n: number) => number;
type System = (x: Signal) => Signal;
const START = -50; // inputs are zero before this

const SYSTEMS: Record<string, [label: string, system: System]> = {
  average: ["y[n] = (x[n] + x[n−1]) / 2", (x) => (n) => (x(n) + x(n - 1)) / 2],
  offset: ["y[n] = x[n] + 1", (x) => (n) => x(n) + 1],
  square: ["y[n] = x[n]²", (x) => (n) => x(n) ** 2],
  ramp: ["y[n] = n · x[n]", (x) => (n) => n * x(n)],
  reverse: ["y[n] = x[−n]", (x) => (n) => x(-n)],
  accumulate: [
    "y[n] = y[n−1] + x[n]",
    (x) => (n) => {
      let y = 0;
      for (let k = START; k <= n; k++) y += x(k);
      return y;
    },
  ],
  advance: ["y[n] = x[n+1] − x[n]", (x) => (n) => x(n + 1) - x(n)],
};
const NS = range(17, -8);
const table =
  (from: number, values: number[]): Signal =>
  (n) =>
    values[n - from] ?? 0;
const X1 = table(-2, [1, 2, 0, -1, 1.5, 0.5]);
const X2 = table(-1, [-1, 1, 1, 0, 2]);
const SHIFT = 3;
const gap = (a: number[], b: number[]) =>
  Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const sample = (y: Signal, over = NS) => over.map((n) => y(n) + 0);

/** The two sides of each test, over the shown range. */
const TESTS: Record<
  string,
  {
    label: string;
    names: [string, string];
    run: (T: System) => [number[], number[]];
  }
> = {
  linear: {
    label: "Linearity: 2x₁ + x₂",
    names: ["T{2x₁ + x₂}", "2T{x₁} + T{x₂}"],
    run: (T) => {
      const [a, b] = [T(X1), T(X2)];
      return [
        sample(T((n) => 2 * X1(n) + X2(n))),
        sample((n) => 2 * a(n) + b(n)),
      ];
    },
  },
  shift: {
    label: "Time invariance: delay by 3",
    names: ["response to x₁[n−3]", "y[n−3]"],
    run: (T) => {
      const y = T(X1);
      return [sample(T((n) => X1(n - SHIFT))), sample((n) => y(n - SHIFT))];
    },
  },
  causal: {
    label: "Causality: change x₁ after n = 0",
    names: ["output for x₁", "output for changed x₁"],
    run: (T) => [
      sample(T(X1)),
      sample(T((n) => X1(n) + (n > 0 && n < 6 ? 1 : 0))),
    ],
  },
  stable: {
    label: "Stability: step input u[n]",
    names: ["input", "output"],
    run: (T) => {
      const u: Signal = (n) => (n >= 0 ? 1 : 0);
      return [sample(u), sample(T(u))];
    },
  },
};
function verdicts(T: System) {
  const pair = (id: string) => TESTS[id].run(T);
  const past = NS.map((n, i) => [n, i]).filter(([n]) => n <= 0);
  const [a, b] = pair("causal");
  const growth = (n: number) => Math.abs(T((k) => (k >= 0 ? 1 : 0))(n));
  return {
    linear: gap(...pair("linear")) < 1e-9,
    shift: gap(...pair("shift")) < 1e-9,
    causal: past.every(([, i]) => Math.abs(a[i] - b[i]) < 1e-9),
    stable: growth(400) < 1.5 * Math.max(growth(200), 1),
  };
}
const NO = {
  linear: "not linear",
  shift: "not time-invariant",
  causal: "not causal",
  stable: "not stable",
};
const YES = {
  linear: "linear",
  shift: "time-invariant",
  causal: "causal",
  stable: "stable",
};

export const ltiPropertiesLab = modelLab({
  id: "lti-system-properties",
  title: "Properties of LTI Systems",
  description:
    "Put seven discrete-time systems through the tests for linearity, time invariance, causality and stability, and see each test pass or fail sample by sample.",
  tags: [
    "lti",
    "linearity",
    "time invariance",
    "causality",
    "stability",
    "discrete-time systems",
  ],
  aim: "To test discrete-time systems for linearity, time invariance, causality and stability.",
  theory: [
    "A discrete-time system $T$ turns an input sequence $x[n]$ into an output $y[n]$. Four questions decide how it can be analysed.",
    "**Linearity.** A weighted sum of inputs must give the same weighted sum of outputs: $$T\\{a x_1 + b x_2\\} = a\\,T\\{x_1\\} + b\\,T\\{x_2\\}$$ **Time invariance.** Delaying the input must only delay the output by the same amount.",
    "**Causality.** The output at time $n$ may depend on present and past inputs only. **Stability** (BIBO). Every bounded input must give a bounded output.",
    "A system that is linear and time-invariant (LTI) is fully described by its impulse response $h[n]$: its output is the convolution $x[n] * h[n]$. An LTI system is causal if $h[n] = 0$ for $n < 0$, and stable if $\\sum |h[n]|$ is finite.",
    "One failed test proves that a property is absent. A passed test only supports it; the proof comes from the equation. The step input used for stability is enough to expose the two unstable systems here.",
  ],
  tools: [
    ["Systems", "Seven difference equations"],
    ["Test inputs", "Two short sequences x₁[n] and x₂[n], and the unit step"],
    ["Comparator", "Largest difference between the two sides of a test"],
  ],
  controls: [
    {
      kind: "choice",
      id: "system",
      label: "System",
      options: Object.entries(SYSTEMS).map(
        ([k, [label]]) => [k, label] as const,
      ),
      value: "average",
    },
    {
      kind: "choice",
      id: "test",
      label: "Test",
      options: Object.entries(TESTS).map(([k, t]) => [k, t.label] as const),
      value: "linear",
    },
  ],
  compute: (v) => {
    const [label, T] = SYSTEMS[String(v.system)];
    const id = String(v.test) as keyof typeof YES;
    const test = TESTS[id];
    const [a, b] = test.run(T);
    const all = verdicts(T);
    const word = (k: keyof typeof YES) => (all[k] ? YES[k] : NO[k]);
    const from = NS[0];
    return {
      views: [
        stemPlot(
          `${label}: ${test.names[0]}`,
          [{ ...stems(test.names[0], a, from), color: 1 }],
          "value",
        ),
        stemPlot(
          `${label}: ${test.names[1]}`,
          [{ ...stems(test.names[1], b, from), color: 2 }],
          "value",
        ),
        {
          kind: "table",
          title: "All four tests for this system",
          headers: ["Linear", "Time-invariant", "Causal", "Stable"],
          rows: [
            [all.linear, all.shift, all.causal, all.stable].map((x) =>
              x ? "✓ yes" : "✗ no",
            ),
          ],
        },
      ],
      readings: [
        id === "stable"
          ? { id: "gap", label: "Output at n = 8", value: b[b.length - 1] }
          : { id: "gap", label: "Largest difference", value: gap(a, b) },
        { id: "verdict", label: "This system is", value: word(id) },
        {
          id: "lti",
          label: "LTI?",
          value: all.linear && all.shift ? "yes" : "no",
        },
      ],
    };
  },
  steps: [
    {
      label: "A system that passes",
      body: "The two-point average gives the same sequence in both plots, so it is linear. The table shows that it passes the other tests too: it is a causal, stable LTI system.",
      set: { system: "average", test: "linear" },
      expect: { gap: 0, verdict: "linear", lti: "yes" },
    },
    {
      label: "A constant breaks linearity",
      body: "Choose y[n] = x[n] + 1. Its graph is a straight line, yet the system is not linear. The left side contains the constant once, the right side three times (2 + 1), so the two differ by 2 everywhere.",
      set: { system: "offset" },
      expect: { gap: 2, verdict: "not linear", lti: "no" },
    },
    {
      label: "A square breaks linearity",
      body: "Choose y[n] = x[n]². Doubling the input makes the output four times larger, so the test fails. Now look at the table: squaring is still time-invariant, causal and stable.",
      set: { system: "square" },
      expect: { verdict: "not linear", lti: "no" },
    },
    {
      label: "A changing gain breaks time invariance",
      body: "Choose y[n] = n·x[n] and the delay test. The same pulse gets a larger gain when it arrives later. The two plots differ, though the system is linear.",
      set: { system: "ramp", test: "shift" },
      expect: { verdict: "not time-invariant", lti: "no" },
    },
    {
      label: "Time reversal",
      body: "Choose y[n] = x[−n]. A delayed input is reflected to an earlier time, while the delayed output moves later. The system is linear, but it is not time-invariant.",
      set: { system: "reverse" },
      expect: { verdict: "not time-invariant", lti: "no" },
    },
    {
      label: "Look into the future",
      body: "Choose y[n] = x[n+1] − x[n] and the causality test. The input is changed only from n = 1 on, yet the output at n = 0 changes. The system is LTI but not causal, so it cannot run in real time.",
      set: { system: "advance", test: "causal" },
      expect: { verdict: "not causal", lti: "yes" },
    },
    {
      label: "Grow without limit",
      body: "Choose the accumulator y[n] = y[n−1] + x[n] and the step input. The input never exceeds 1, but the output is 9 at n = 8 and keeps growing. The system is LTI and causal, but not stable.",
      set: { system: "accumulate", test: "stable" },
      expect: { gap: 9, verdict: "not stable", lti: "yes" },
    },
  ],
  observations: {
    paragraphs: [
      "Run all four tests on every system and compare with this table.",
    ],
    table: {
      headers: ["System", "Linear", "Time-invariant", "Causal", "Stable"],
      rows: [
        ["(x[n] + x[n−1]) / 2", "yes", "yes", "yes", "yes"],
        ["x[n] + 1", "no", "yes", "yes", "yes"],
        ["x[n]²", "no", "yes", "yes", "yes"],
        ["n · x[n]", "yes", "no", "yes", "no"],
        ["x[−n]", "yes", "no", "no", "yes"],
        ["y[n−1] + x[n]", "yes", "yes", "yes", "no"],
        ["x[n+1] − x[n]", "yes", "yes", "no", "yes"],
      ],
    },
  },
  conclusion: [
    "The four properties are independent: each of the systems tested fails a different set of them.",
    "Only the average, the accumulator and the difference are LTI. They alone can be described by an impulse response and analysed by convolution.",
  ],
});
