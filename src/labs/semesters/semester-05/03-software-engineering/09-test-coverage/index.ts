import { modelLab } from "@/labs/model/model-lab";
import { type DiagramEdge, type DiagramNode } from "@/labs/model/types";

// The program under test. Node n stands for source line n.
const SOURCE = [
  "int fine(int days, int student) {",
  "  int f = 0;",
  "  while (days > 0) {",
  "    if (days > 7)",
  "      f = f + 5;",
  "    else",
  "      f = f + 1;",
  "    days = days - 1;",
  "  }",
  "  if (student)",
  "    f = f / 2;",
  "  return f;",
  "}",
];
const NODES: readonly [line: number, label: string, x: number, y: number][] = [
  [2, "2", 60, 60],
  [3, "3", 170, 60],
  [4, "4", 280, 60],
  [5, "5", 390, 25],
  [7, "7", 390, 95],
  [8, "8", 500, 60],
  [10, "10", 170, 190],
  [11, "11", 300, 235],
  [12, "12", 430, 190],
];
const EDGES: readonly [from: number, to: number, label?: string][] = [
  [2, 3],
  [3, 4, "T"],
  [3, 10, "F"],
  [4, 5, "T"],
  [4, 7, "F"],
  [5, 8],
  [7, 8],
  [8, 3],
  [10, 11, "T"],
  [10, 12, "F"],
  [11, 12],
];
const TESTS: Record<string, [days: number, student: boolean]> = {
  "0-n": [0, false],
  "0-y": [0, true],
  "3-n": [3, false],
  "3-y": [3, true],
  "9-n": [9, false],
  "9-y": [9, true],
};
/** Runs the program and lists the nodes it passes. */
export function trace(
  days: number,
  student: boolean,
): { path: number[]; result: number } {
  const path = [2];
  let f = 0;
  for (;;) {
    path.push(3);
    if (!(days > 0)) break;
    path.push(4);
    if (days > 7) {
      path.push(5);
      f += 5;
    } else {
      path.push(7);
      f += 1;
    }
    path.push(8);
    days -= 1;
  }
  path.push(10);
  if (student) {
    path.push(11);
    f = Math.floor(f / 2);
  }
  path.push(12);
  return { path, result: f };
}

export const testCoverageLab = modelLab({
  id: "test-coverage-structural-complexity",
  title: "Test Coverage and Structural Complexity",
  description:
    "Run test cases through the control flow graph of a C function, watch statement and branch coverage grow, and compute its cyclomatic complexity.",
  tags: [
    "cyclomatic complexity",
    "control flow graph",
    "statement coverage",
    "branch coverage",
    "testing",
  ],
  aim: "To find the cyclomatic complexity of a function from its control flow graph, and to measure the statement and branch coverage of a set of tests.",
  theory: [
    "The **control flow graph** of a function has a node for each statement and an arrow for each possible step from one statement to the next. A decision has two arrows out, one for true and one for false.",
    "The **cyclomatic complexity** (McCabe) is the number of independent paths through the graph: $$V(G) = E - N + 2 = P + 1$$ with E edges, N nodes and P decisions with two ways out. It is an upper limit for the number of tests needed to cover every branch. Values above 10 are a sign that a function should be split.",
    "**Statement coverage** is the share of statements that the tests have run at least once. **Branch coverage** is the share of the ways out of the decisions that have been taken.",
    "Full branch coverage includes full statement coverage, but not the other way round: an *if* without *else* can hide an untested way.",
    "Even full branch coverage does not prove a program right. It only shows that no branch was left out.",
  ],
  tools: [
    [
      "Function under test",
      "Library fine: ₹1 for a day, ₹5 for each day above 7, half for students",
    ],
    ["Control flow graph", "The node number is the source line"],
    ["Test bench", "Six inputs; each run is recorded"],
  ],
  controls: [
    {
      kind: "events",
      id: "tests",
      label: "Run a test: days late, student?",
      options: Object.entries(TESTS).map(
        ([k, [d, s]]) => [k, `${d}, ${s ? "yes" : "no"}`] as const,
      ),
      value: "",
    },
  ],
  compute: (v) => {
    const runs = String(v.tests)
      .split(",")
      .filter(Boolean)
      .map((t) => ({ input: TESTS[t], ...trace(...TESTS[t]) }));
    const nodes = new Set(runs.flatMap((r) => r.path));
    const key = (a: number, b: number) => `${a}-${b}`;
    const edges = new Set(
      runs.flatMap((r) => r.path.slice(1).map((n, i) => key(r.path[i], n))),
    );
    const branches = EDGES.filter(([, , label]) => label);
    const taken = branches.filter(([a, b]) => edges.has(key(a, b)));
    const missing = branches.filter(([a, b]) => !edges.has(key(a, b)));
    return {
      views: [
        {
          kind: "diagram",
          title: "Control flow graph (green: covered)",
          width: 560,
          height: 265,
          nodes: NODES.map(([n, label, x, y]): DiagramNode => ({
            id: String(n),
            label,
            x,
            y,
            w: 40,
            h: 40,
            shape: "circle",
            tone: nodes.has(n) ? "done" : undefined,
          })),
          edges: EDGES.map(([a, b, label]): DiagramEdge => ({
            from: String(a),
            to: String(b),
            label,
            tone: edges.has(key(a, b)) ? "done" : undefined,
            via:
              a === 8
                ? [
                    [500, 140],
                    [215, 140],
                  ]
                : undefined,
          })),
        },
        {
          kind: "text",
          title: "Source (green: run at least once)",
          mono: true,
          lines: SOURCE.map((text, i) => ({
            text: `${String(i + 1).padStart(2)}  ${text}`,
            tone: nodes.has(i + 1) ? "done" : undefined,
          })),
        },
        {
          kind: "table",
          title: "Tests run",
          headers: ["No.", "days", "student", "Fine", "Path"],
          rows: runs.map((r, i) => [
            String(i + 1),
            String(r.input[0]),
            r.input[1] ? "yes" : "no",
            `₹${r.result}`,
            r.path.length > 16
              ? `${r.path.slice(0, 11).join("–")}–…–${r.path.slice(-3).join("–")}`
              : r.path.join("–"),
          ]),
        },
      ],
      readings: [
        {
          id: "size",
          label: "Edges, nodes",
          value: `${EDGES.length}, ${NODES.length}`,
        },
        {
          id: "vg",
          label: "V(G) = E − N + 2",
          value: EDGES.length - NODES.length + 2,
        },
        {
          id: "statements",
          label: "Statement coverage",
          value: (100 * nodes.size) / NODES.length,
          unit: "%",
          digits: 0,
        },
        {
          id: "branches",
          label: "Branch coverage",
          value: (100 * taken.length) / branches.length,
          unit: "%",
          digits: 0,
        },
        {
          id: "missing",
          label: "Branches not taken",
          value: missing.map(([a, , l]) => `${a}${l}`).join(", ") || "none",
        },
      ],
    };
  },
  steps: [
    {
      label: "Compute the complexity",
      body: "Count the graph: 11 edges and 9 nodes give V(G) = 11 − 9 + 2 = 4. The same number comes from the decisions in lines 3, 4 and 10: 3 + 1 = 4. No test has been run yet.",
      expect: { size: "11, 9", vg: 4, statements: 0, branches: 0 },
    },
    {
      label: "Run the simplest test",
      body: "Run 0 days, no student. The loop is skipped. Only lines 2, 3, 10 and 12 run: 4 of 9 statements, and 2 of 6 branches.",
      set: { tests: "0-n" },
      expect: { statements: 44.4, branches: 33.3, missing: "3T, 4T, 4F, 10T" },
    },
    {
      label: "Enter the loop",
      body: "Add 3 days, no student. The loop body runs through the else part. Line 5 and line 11 are still untouched.",
      set: { tests: "0-n,3-n" },
      expect: { statements: 77.8, branches: 66.7, missing: "4T, 10T" },
    },
    {
      label: "Cover every statement with one test",
      body: "Start again with a single test: 9 days, a student. Days 9 and 8 cost ₹5, the other seven ₹1. That is ₹17, halved to ₹8. All statements are green, but branch 10F was never taken: nobody has tested a fine that is not halved.",
      set: { tests: "9-y" },
      expect: { statements: 100, branches: 83.3, missing: "10F" },
    },
    {
      label: "Cover every branch",
      body: "Add 0 days, no student. Two tests now cover all six branches, fewer than V(G) = 4. Four tests would be needed to run four independent paths one by one.",
      set: { tests: "9-y,0-n" },
      expect: { statements: 100, branches: 100, missing: "none" },
    },
  ],
  observations: {
    paragraphs: ["V(G) = 4 for this function."],
    table: {
      headers: ["Tests (days, student)", "Statements", "Branches"],
      rows: [
        ["(0, no)", "44 %", "33 %"],
        ["(0, no), (3, no)", "78 %", "67 %"],
        ["(9, yes)", "100 %", "83 %"],
        ["(9, yes), (0, no)", "100 %", "100 %"],
      ],
    },
  },
  conclusion: [
    "All statements can be covered while a branch is still untested. Branch coverage is the stronger measure.",
    "Cyclomatic complexity gives the number of independent paths, and with it an upper limit for the tests needed to cover all branches.",
  ],
});
