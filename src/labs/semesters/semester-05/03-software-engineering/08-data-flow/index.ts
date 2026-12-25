import { modelLab } from "@/labs/model/model-lab";
import { answers, question, score } from "@/labs/model/quiz";
import {
  type Control,
  type DiagramEdge,
  type DiagramNode,
} from "@/labs/model/types";

const PLACES: Record<
  string,
  {
    label: string;
    kind: "external" | "process" | "store";
    x: number;
    y: number;
  }
> = {
  member: { label: "Member", kind: "external", x: 70, y: 70 },
  librarian: { label: "Librarian", kind: "external", x: 70, y: 310 },
  p1: { label: "1\nSearch books", kind: "process", x: 270, y: 70 },
  p2: { label: "2\nIssue book", kind: "process", x: 270, y: 190 },
  p3: { label: "3\nReturn book", kind: "process", x: 270, y: 310 },
  books: { label: "D1  Books", kind: "store", x: 540, y: 70 },
  loans: { label: "D2  Loans", kind: "store", x: 540, y: 250 },
};
type Flow = {
  id: string;
  label: string;
  from: string;
  to: string;
  ask?: [end: "from" | "to", why: string];
};
const FLOWS: readonly Flow[] = [
  { id: "query", label: "search words", from: "member", to: "p1" },
  {
    id: "result",
    label: "list of books",
    from: "p1",
    to: "member",
    ask: [
      "to",
      "The member asked, so the answer goes back to the member. It crosses the system border.",
    ],
  },
  {
    id: "records",
    label: "book records",
    from: "books",
    to: "p1",
    ask: [
      "from",
      "Search reads what is stored about books, and that is in D1.",
    ],
  },
  { id: "request", label: "issue request", from: "member", to: "p2" },
  { id: "state", label: "copy state", from: "books", to: "p2" },
  {
    id: "newloan",
    label: "new loan",
    from: "p2",
    to: "loans",
    ask: [
      "to",
      "The loan must be kept until the book comes back, so it goes to a store.",
    ],
  },
  { id: "slip", label: "due-date slip", from: "p2", to: "member" },
  { id: "returned", label: "returned copy", from: "librarian", to: "p3" },
  {
    id: "open",
    label: "open loan",
    from: "loans",
    to: "p3",
    ask: [
      "from",
      "The process needs the due date to compute the fine. It is in D2.",
    ],
  },
  {
    id: "fine",
    label: "fine notice",
    from: "p3",
    to: "librarian",
    ask: [
      "from",
      "The fine must be computed from the due date, and only a process can do that. A store cannot send data out by itself.",
    ],
  },
];
const ALL = Object.entries(PLACES).map(
  ([k, p]) => [k, p.label.replace("\n", " ")] as const,
);
const controls: Control[] = FLOWS.filter((f) => f.ask).map((f) =>
  question(
    f.id,
    f.ask![0] === "to"
      ? `“${f.label}” leaves ${PLACES[f.from].label.replace("\n", " ")} and goes to`
      : `“${f.label}” enters ${PLACES[f.to].label.replace("\n", " ")} and comes from`,
    ALL,
    f[f.ask![0]],
    f.ask![1],
  ),
);
/** The flows as the student has drawn them; open ones are left out. */
function drawn(v: Readonly<Record<string, unknown>>): Flow[] {
  return FLOWS.flatMap((f) => {
    if (!f.ask) return [f];
    const place = String(v[f.id]);
    return place ? [{ ...f, [f.ask[0]]: place }] : [];
  });
}
export function dfdFaults(flows: readonly Flow[]): string[] {
  const kind = (p: string) => PLACES[p].kind;
  const name = (p: string) => PLACES[p].label.replace("\n", " ");
  const out: string[] = [];
  for (const f of flows) {
    if (f.from === f.to)
      out.push(`“${f.label}” starts and ends at ${name(f.from)}.`);
    else if (kind(f.from) !== "process" && kind(f.to) !== "process")
      out.push(
        `“${f.label}” goes from ${name(f.from)} to ${name(f.to)} without a process.`,
      );
  }
  for (const [p, { kind: k }] of Object.entries(PLACES)) {
    const has = (end: "from" | "to") => flows.some((f) => f[end] === p);
    if (k === "process" && !has("from")) out.push(`${name(p)} has no output.`);
    if (k === "process" && !has("to")) out.push(`${name(p)} has no input.`);
    if (k === "store" && !has("to") && p !== "books")
      out.push(`${name(p)} is read but never written.`);
    if (k === "store" && !has("from"))
      out.push(`${name(p)} is written but never read.`);
  }
  // balance: flows across the border must be those of the context diagram
  const across = (list: readonly Flow[]) =>
    new Set(
      list
        .filter((f) => kind(f.from) === "external" || kind(f.to) === "external")
        .map(
          (f) =>
            `${f.label}|${kind(f.from) === "external" ? f.from : ""}|${kind(f.to) === "external" ? f.to : ""}`,
        ),
    );
  const [context, level1] = [across(FLOWS), across(flows)];
  for (const f of context)
    if (!level1.has(f))
      out.push(
        `Not balanced: “${f.split("|")[0]}” of the context diagram is missing or leads elsewhere.`,
      );
  for (const f of level1)
    if (!context.has(f))
      out.push(
        `Not balanced: “${f.split("|")[0]}” crosses the border here but not so in the context diagram.`,
      );
  return out;
}

export const dataFlowLab = modelLab({
  id: "data-flow-diagrams",
  title: "Data Flow Diagrams",
  description:
    "Connect the flows of a level 1 data flow diagram and let the checker look for illegal flows, unused stores and a level that does not balance.",
  tags: [
    "dfd",
    "context diagram",
    "data store",
    "balancing",
    "structured analysis",
  ],
  aim: "To draw the context diagram and the level 1 data flow diagram of a library system, and to check them against the rules.",
  theory: [
    "A **data flow diagram** (DFD) shows how data move through a system: where they come from, what is done with them and where they are kept. It does not show order, decisions or loops.",
    "There are four symbols. A rectangle is an **external entity**, a source or receiver outside the system. A circle is a **process**, which changes data. An open box is a **data store**. An arrow is a **data flow** with a name.",
    "The **context diagram** (level 0) shows the whole system as one process with its external entities. **Level 1** opens this process into its main parts.",
    "The rules: every flow starts or ends at a process, so data cannot pass directly between entities and stores. Every process has at least one input and one output. A store that is written should also be read.",
    "**Balancing**: the flows that cross the system border at level 1 must be the same as those in the context diagram. D1 is filled by the purchase department, which is left out here.",
  ],
  tools: [
    ["Context diagram", "Given: six flows across the border"],
    ["Level 1 diagram", "Three processes, two stores; five flows to connect"],
    ["Rule checker", "Reports every broken rule"],
  ],
  controls,
  compute: (v) => {
    const flows = drawn(v);
    const faults = dfdFaults(flows);
    const nodes: DiagramNode[] = Object.entries(PLACES).map(([id, p]) => ({
      id,
      label: p.label,
      x: p.x,
      y: p.y,
      w: p.kind === "process" ? 100 : 110,
      h: p.kind === "process" ? 80 : 40,
      shape:
        p.kind === "process" ? "circle" : p.kind === "store" ? "store" : "box",
    }));
    // flows between the same two places run side by side
    const edges: DiagramEdge[] = flows.map((f, i) => {
      const [a, b] = [PLACES[f.from], PLACES[f.to]];
      const same = flows.filter(
        (g) => [g.from, g.to].sort().join() === [f.from, f.to].sort().join(),
      );
      const bend =
        same.length > 1 ? (same.indexOf(f) - (same.length - 1) / 2) * 34 : 0;
      const legal =
        f.from !== f.to && (a.kind === "process" || b.kind === "process");
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const turn = f.from < f.to ? 1 : -1; // one side for both directions
      const at = (k: number) =>
        [
          a.x + (b.x - a.x) * k - ((b.y - a.y) / d) * bend * turn,
          a.y + (b.y - a.y) * k + ((b.x - a.x) / d) * bend * turn,
        ] as const;
      return {
        from: f.from,
        to: f.to,
        label: f.label,
        tone: legal ? undefined : "wrong",
        via:
          f.from === f.to
            ? [
                [a.x + 70, a.y - 45 + (i % 2)],
                [a.x + 70, a.y + 45],
              ]
            : !legal && a.x !== b.x
              ? // through the gap between two processes, not behind one
                ([
                  [200, Math.min(a.y, b.y) < 160 ? 130 : 252],
                  [410, Math.min(a.y, b.y) < 160 ? 130 : 252],
                ].sort((p, q) => (a.x < b.x ? p[0] - q[0] : q[0] - p[0])) as [
                  number,
                  number,
                ][])
              : bend
                ? [at(0.4), at(0.6)]
                : undefined,
      };
    });
    const ctx = (id: string, x: number, label: string): DiagramNode => ({
      id,
      x,
      y: 90,
      w: 100,
      h: 40,
      shape: "box",
      label,
    });
    return {
      views: [
        {
          kind: "diagram",
          title: "Level 1 diagram",
          width: 640,
          height: 370,
          nodes,
          edges,
        },
        {
          kind: "text",
          title: "Rule check",
          lines: faults.length
            ? faults.map((text) => ({ text, tone: "wrong" as const }))
            : [
                {
                  text: "All rules are kept, and level 1 balances with the context diagram.",
                  tone: "done" as const,
                },
              ],
        },
        {
          kind: "diagram",
          title: "Context diagram (given)",
          width: 640,
          height: 180,
          nodes: [
            ctx("member", 70, "Member"),
            ctx("librarian", 570, "Librarian"),
            {
              id: "system",
              x: 320,
              y: 90,
              w: 120,
              h: 90,
              shape: "circle",
              label: "0\nLibrary system",
            },
          ],
          edges: [
            {
              from: "member",
              to: "system",
              label: "search words",
              via: [
                [110, 28],
                [270, 28],
              ],
            },
            {
              from: "system",
              to: "member",
              label: "list of books",
              via: [
                [230, 62],
                [160, 62],
              ],
            },
            {
              from: "member",
              to: "system",
              label: "issue request",
              via: [
                [160, 100],
                [230, 100],
              ],
            },
            {
              from: "system",
              to: "member",
              label: "due-date slip",
              via: [
                [270, 150],
                [110, 150],
              ],
            },
            {
              from: "librarian",
              to: "system",
              label: "returned copy",
              via: [
                [530, 45],
                [370, 45],
              ],
            },
            {
              from: "system",
              to: "librarian",
              label: "fine notice",
              via: [
                [370, 135],
                [530, 135],
              ],
            },
          ],
        },
      ],
      readings: [
        ...score(controls, v),
        { id: "flows", label: "Flows drawn", value: flows.length },
        { id: "faults", label: "Rules broken", value: faults.length },
      ],
    };
  },
  steps: [
    {
      label: "Read the context diagram",
      body: "The whole system is one process. The member and the librarian are outside it, and six flows cross the border. At level 1, five of the ten flows are drawn. The checker lists what is still missing.",
      expect: { flows: 5, right: "0 of 5" },
    },
    {
      label: "Break a rule",
      body: "Here the fine notice is taken straight from the store D2 to the librarian. The checker marks it: no process stands between them, and nothing in the diagram computes the fine.",
      set: { fine: "loans" },
      expect: { flows: 6, right: "0 of 5" },
    },
    {
      label: "Complete the search",
      body: "Process 1 reads the book records from D1 and sends the list back to the member.",
      set: answers(controls, "records", "result"),
      expect: { right: "2 of 5" },
    },
    {
      label: "Complete the issue",
      body: "Process 2 writes the new loan to D2. It must not go to the member: a loan that is not stored is forgotten.",
      set: answers(controls, "newloan"),
      expect: { right: "3 of 5" },
    },
    {
      label: "Complete the return",
      body: "Process 3 reads the open loan from D2 and computes the fine notice for the librarian. All ten flows are drawn, every rule is kept, and the six flows across the border match the context diagram.",
      set: answers(controls, "open", "fine"),
      expect: { right: "5 of 5", flows: 10, faults: 0 },
    },
  ],
  observations: {
    paragraphs: [
      "The six flows across the border are the same at both levels.",
    ],
    table: {
      headers: ["Process", "Inputs", "Outputs"],
      rows: [
        ["1 Search books", "search words, book records", "list of books"],
        [
          "2 Issue book",
          "issue request, copy state",
          "new loan, due-date slip",
        ],
        ["3 Return book", "returned copy, open loan", "fine notice"],
      ],
    },
  },
  conclusion: [
    "A DFD shows where data come from, how they are changed and where they are kept.",
    "The rules catch most mistakes without knowing the application: a flow without a process, a process without output, a store that is never read, or a level that does not balance.",
  ],
});
