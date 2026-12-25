import { modelLab } from "@/labs/model/model-lab";
import { cocomo, halstead, type Mode } from "@/labs/model/software";
import { curve } from "@/labs/model/views";

const MODES: readonly [Mode, string][] = [
  ["organic", "Organic: small team, familiar work"],
  ["semidetached", "Semi-detached: mixed experience"],
  ["embedded", "Embedded: tight constraints"],
];
const LEVELS = {
  rely: { low: 0.88, nominal: 1, high: 1.15, "very high": 1.4 },
  acap: { low: 1.19, nominal: 1, high: 0.86, "very high": 0.71 },
  tool: { low: 1.1, nominal: 1, high: 0.91, "very high": 0.83 },
} as const;
const options = (id: keyof typeof LEVELS) =>
  Object.entries(LEVELS[id]).map(
    ([k, f]) => [k, `${k} (${f.toFixed(2)})`] as const,
  );

const PROGRAMS: Record<string, [string, string]> = {
  max: [
    "Larger of two numbers",
    "int max(int a, int b) {\n  if (a > b)\n    return a;\n  return b;\n}",
  ],
  gcd: [
    "Greatest common divisor",
    "int gcd(int a, int b) {\n  while (b != 0) {\n    int r = a % b;\n    a = b;\n    b = r;\n  }\n  return a;\n}",
  ],
  sum: [
    "Sum of an array",
    "int sum(int x[], int n) {\n  int s = 0;\n  int i;\n  for (i = 0; i < n; i = i + 1)\n    s = s + x[i];\n  return s;\n}",
  ],
};

export const projectMetricsLab = modelLab({
  id: "project-metrics-estimation",
  title: "Estimation of Project Metrics: COCOMO and Halstead",
  description:
    "Estimate the effort, time and staff of a project from its size with COCOMO, and measure a small program with Halstead's metrics.",
  tags: ["cocomo", "halstead", "effort estimation", "kloc", "software metrics"],
  aim: "To estimate the effort, duration and team size of a software project with the COCOMO model, and to compute Halstead's metrics of a program.",
  theory: [
    "**COCOMO** (Boehm, 1981) estimates effort from the size in thousands of lines of code (KLOC): $$E = a\\,(\\text{KLOC})^b \\text{ person-months}, \\qquad T = 2.5\\,E^d \\text{ months}$$ The average team is $E/T$ people.",
    "The constants depend on the kind of project. Basic COCOMO has $a, b, d$ = 2.4, 1.05, 0.38 for organic, 3.0, 1.12, 0.35 for semi-detached and 3.6, 1.20, 0.32 for embedded projects. Since $b > 1$, doubling the size more than doubles the effort.",
    "Intermediate COCOMO multiplies the effort by cost drivers, such as required reliability, analyst capability and the use of tools. Its $a$ is 3.2, 3.0 and 2.8. A nominal driver is 1.",
    "**Halstead** measures a finished program from its tokens. With $n_1$ different operators, $n_2$ different operands, and $N_1$, $N_2$ their total numbers: $$V = (N_1 + N_2)\\log_2(n_1 + n_2), \\quad D = \\frac{n_1}{2}\\cdot\\frac{N_2}{n_2}, \\quad E = D\\,V$$ $V$ is the volume in bits, $D$ the difficulty and $E$ the effort. The time to write it is about $E/18$ seconds.",
  ],
  tools: [
    ["COCOMO calculator", "Basic and intermediate, 1 to 200 KLOC"],
    ["Cost drivers", "Reliability, analyst capability, tools"],
    [
      "Halstead counter",
      "Three short C functions; a pair of brackets counts as one operator",
    ],
  ],
  controls: [
    {
      kind: "range",
      id: "kloc",
      label: "Size",
      min: 1,
      max: 200,
      step: 1,
      unit: "KLOC",
      value: 32,
    },
    {
      kind: "choice",
      id: "mode",
      label: "Kind of project",
      options: MODES,
      value: "organic",
    },
    {
      kind: "choice",
      id: "model",
      label: "Model",
      options: [
        ["basic", "Basic COCOMO"],
        ["intermediate", "Intermediate COCOMO"],
      ],
      value: "basic",
    },
    {
      kind: "choice",
      id: "rely",
      label: "Required reliability (intermediate)",
      options: options("rely"),
      value: "nominal",
    },
    {
      kind: "choice",
      id: "acap",
      label: "Analyst capability (intermediate)",
      options: options("acap"),
      value: "nominal",
    },
    {
      kind: "choice",
      id: "tool",
      label: "Use of tools (intermediate)",
      options: options("tool"),
      value: "nominal",
    },
    {
      kind: "choice",
      id: "program",
      label: "Program for Halstead's metrics",
      options: Object.entries(PROGRAMS).map(([k, [l]]) => [k, l] as const),
      value: "max",
    },
  ],
  compute: (v) => {
    const kloc = Number(v.kloc);
    const eaf =
      LEVELS.rely[v.rely as "low"] *
      LEVELS.acap[v.acap as "low"] *
      LEVELS.tool[v.tool as "low"];
    const drivers = v.model === "basic" ? null : eaf;
    const { effort, months, staff } = cocomo(v.mode as Mode, kloc, drivers);
    const code = PROGRAMS[String(v.program)][1];
    const h = halstead(code);
    const list = (m: Map<string, number>) =>
      [...m].map(([k, n]) => `${k} × ${n}`).join(",  ");
    const top = Math.max(...MODES.map(([m]) => cocomo(m, 200, drivers).effort));
    const unit = 10 ** Math.floor(Math.log10(top));
    return {
      views: [
        {
          kind: "plot",
          title: "Effort against size",
          x: { label: "size (KLOC)", min: 0, max: 200 },
          y: {
            label: "person-months",
            min: 0,
            max: Math.ceil((top * 1.05) / unit) * unit,
          },
          marks: [{ axis: "x", value: kloc, label: `${kloc} KLOC` }],
          series: MODES.map(([m]) =>
            curve(
              m === "semidetached" ? "semi-detached" : m,
              (k) => cocomo(m, k, drivers).effort,
              0,
              200,
              80,
            ),
          ),
        },
        {
          kind: "text",
          title: "Program under measurement",
          mono: true,
          lines: code.split("\n").map((text) => ({ text })),
        },
        {
          kind: "table",
          title: "Tokens of the program",
          headers: ["Kind", "Different", "Total", "List"],
          rows: [
            ["Operators", h.n1, h.N1, list(h.operators)],
            ["Operands", h.n2, h.N2, list(h.operands)],
          ],
        },
      ],
      readings: [
        { id: "effort", label: "Effort", value: effort, unit: "PM", digits: 1 },
        {
          id: "months",
          label: "Duration",
          value: months,
          unit: "months",
          digits: 1,
        },
        {
          id: "staff",
          label: "Average team",
          value: staff,
          unit: "people",
          digits: 1,
        },
        {
          id: "eaf",
          label: "Cost drivers",
          value: drivers === null ? "not used" : eaf.toFixed(3),
        },
        {
          id: "volume",
          label: "Volume V",
          value: h.volume,
          unit: "bits",
          digits: 1,
        },
        {
          id: "difficulty",
          label: "Difficulty D",
          value: h.difficulty,
          digits: 2,
        },
        { id: "heffort", label: "Halstead effort", value: h.effort, digits: 0 },
        {
          id: "time",
          label: "Time to write",
          value: h.effort / 18,
          unit: "s",
          digits: 0,
        },
      ],
    };
  },
  steps: [
    {
      label: "Estimate a small project",
      body: "Take 32 KLOC, organic, with basic COCOMO. The effort is 2.4 × 32^1.05 = 91 person-months, the duration about 14 months, and the average team 6 to 7 people.",
      set: { kloc: 32, mode: "organic", model: "basic" },
      expect: { effort: 91.3, months: 13.9, staff: 6.6 },
    },
    {
      label: "Make it an embedded project",
      body: "The same size with tight hardware and timing constraints takes 230 person-months, two and a half times as much. The duration hardly changes, so the team must be larger: 16 people.",
      set: { mode: "embedded" },
      expect: { effort: 230.4, months: 14.2, staff: 16.2 },
    },
    {
      label: "Double the size",
      body: "Set 64 KLOC. The effort becomes 529 person-months, 2.3 times as much, because the exponent 1.2 is above 1. Large projects cost more per line.",
      set: { kloc: 64 },
      expect: { effort: 529.3, months: [18.6, 0.1] },
    },
    {
      label: "Use the cost drivers",
      body: "Return to 32 KLOC, organic, and choose the intermediate model. Require high reliability (1.15) and employ highly capable analysts (0.86). Their product is 0.989: the better analysts just pay for the reliability.",
      set: {
        kloc: 32,
        mode: "organic",
        model: "intermediate",
        rely: "high",
        acap: "high",
      },
      expect: { eaf: "0.989", effort: [120.4, 0.5] },
    },
    {
      label: "Measure a program",
      body: "Look at the function max. It has 9 different operators, used 14 times, and 2 operands, a and b, used 6 times. Its volume is 20 × log₂ 11 = 69.2 bits and its difficulty 13.5. Compare the token list with your own count.",
      set: { program: "max" },
      expect: { volume: 69.19, difficulty: 13.5 },
    },
    {
      label: "Measure a longer one",
      body: "Choose the sum of an array. It has more tokens, and it uses the same few names again and again. The volume is 2.7 times that of max and the difficulty is higher too, so the effort is 3.3 times as large.",
      set: { program: "sum" },
      expect: { volume: 183.5, difficulty: 17, heffort: 3119 },
    },
  ],
  observations: {
    paragraphs: ["Basic COCOMO."],
    table: {
      headers: ["Project", "Effort (PM)", "Duration (months)", "Team"],
      rows: [
        ["32 KLOC, organic", "91.3", "13.9", "6.6"],
        ["32 KLOC, embedded", "230.4", "14.2", "16.2"],
        ["64 KLOC, embedded", "529.3", "18.6", "28.5"],
      ],
    },
  },
  conclusion: [
    "COCOMO gives an early estimate from the size and the kind of project. Its result is only as good as the size estimate, and effort grows faster than size.",
    "Halstead's metrics need the finished text of a program. They compare programs by their vocabulary, whatever the layout or the number of lines.",
  ],
});
