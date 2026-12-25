import { modelLab } from "@/labs/model/model-lab";
import { answers, question, score } from "@/labs/model/quiz";
import { type Control, type DiagramEdge } from "@/labs/model/types";

const WHO = [
  ["member", "Member"],
  ["librarian", "Librarian"],
  ["both", "Both"],
] as const;
const CASES: readonly [
  id: string,
  label: string,
  y: number,
  who: string,
  why: string,
][] = [
  [
    "search",
    "Search catalogue",
    125,
    "both",
    "Both look for books: the member to choose one, the librarian to help.",
  ],
  [
    "reserve",
    "Reserve book",
    60,
    "member",
    "The member asks for a book that is out on loan.",
  ],
  [
    "issue",
    "Issue book",
    200,
    "librarian",
    "The librarian records the loan at the desk.",
  ],
  [
    "return",
    "Return book",
    280,
    "librarian",
    "The librarian takes the book back and closes the loan.",
  ],
  [
    "add",
    "Add new book",
    350,
    "librarian",
    "Only library staff change the catalogue.",
  ],
];
const RELATION = [
  ["include", "«include»: always part of it"],
  ["extend", "«extend»: added only in some cases"],
  ["none", "No relation"],
] as const;
const FLOW: readonly [string, string][] = [
  ["card", "Member shows the card"],
  ["check", "System checks the membership"],
  ["scan", "Librarian scans the copy"],
  ["limit", "System checks the loan limit"],
  ["record", "System records the loan and due date"],
  ["slip", "System prints the slip"],
];
const ORDER = FLOW.map(([id]) => id);
const controls: Control[] = [
  ...CASES.map(([id, label, , who, why]) =>
    question(id, `Who starts “${label}”?`, WHO, who, why),
  ),
  question(
    "verify",
    "“Verify membership” and “Issue book”",
    RELATION,
    "include",
    "No book is issued without this check, so it is included every time.",
  ),
  question(
    "fine",
    "“Pay fine” and “Return book”",
    RELATION,
    "extend",
    "A fine is due only when the book is late, so it extends the return.",
  ),
  {
    kind: "events",
    id: "flow",
    label: "Main scenario of “Issue book”: press the actions in order",
    options: FLOW.map(([id, l]) => [id, l] as const).sort((a, b) =>
      a[1].localeCompare(b[1]),
    ),
    value: "",
  },
];

export const useCaseLab = modelLab({
  id: "uml-use-case-diagram",
  title: "UML Use Case Diagram and Scenarios",
  description:
    "Join the actors of a library to their use cases, choose include and extend relations, and put the main scenario of issuing a book in order.",
  tags: ["uml", "use case", "actor", "include", "extend", "scenario"],
  aim: "To draw a use case diagram for a library system and to write the main scenario of one use case.",
  theory: [
    "A **use case** is a complete service that a system gives to someone outside it, such as *Issue book*. An **actor** is the role of a person or another system that takes part. In the diagram an actor is a stick figure, a use case an oval, and the system a box around the ovals.",
    "A line joins an actor to each use case that the actor starts or takes part in. An actor is a role, not a person: a librarian who borrows a book acts as a member.",
    "**«include»** means that one use case always contains another. The arrow points to the included one. **«extend»** means that one use case adds something to another under a condition. The arrow points to the use case that is extended.",
    "The diagram does not show any order. The order belongs to the **scenarios** written for each use case: the main success scenario, and the alternatives when a check fails.",
  ],
  tools: [
    ["Problem statement", "Library information system"],
    ["Diagram", "Drawn from your answers"],
    ["Scenario sheet", "Six actions of “Issue book”"],
  ],
  controls,
  compute: (v) => {
    const edges: DiagramEdge[] = CASES.flatMap(([id]) =>
      (["member", "librarian"] as const)
        .filter((w) => v[id] === w || v[id] === "both")
        .map((w): DiagramEdge => ({ from: w, to: id, head: "none" })),
    );
    if (v.verify === "include")
      edges.push({
        from: "issue",
        to: "verify",
        dashed: true,
        label: "«include»",
      });
    if (v.verify === "extend")
      edges.push({
        from: "verify",
        to: "issue",
        dashed: true,
        label: "«extend»",
      });
    if (v.fine === "include")
      edges.push({
        from: "return",
        to: "fine",
        dashed: true,
        label: "«include»",
      });
    if (v.fine === "extend")
      edges.push({
        from: "fine",
        to: "return",
        dashed: true,
        label: "«extend»",
      });
    const done = String(v.flow).split(",").filter(Boolean);
    const firstWrong = done.findIndex((id, i) => id !== ORDER[i]);
    const right = firstWrong < 0 ? done.length : firstWrong;
    const oval = (id: string, label: string, x: number, y: number) =>
      ({ id, x, y, w: 130, h: 44, shape: "oval", label }) as const;
    return {
      views: [
        {
          kind: "diagram",
          title: "Use case diagram",
          width: 660,
          height: 400,
          nodes: [
            {
              id: "system",
              x: 355,
              y: 200,
              w: 450,
              h: 390,
              shape: "frame",
              label: "Library system",
            },
            {
              id: "member",
              x: 60,
              y: 110,
              w: 40,
              h: 50,
              shape: "actor",
              label: "Member",
            },
            {
              id: "librarian",
              x: 60,
              y: 270,
              w: 40,
              h: 50,
              shape: "actor",
              label: "Librarian",
            },
            ...CASES.map(([id, label, y]) => oval(id, label, 260, y)),
            oval("verify", "Verify membership", 490, 200),
            oval("fine", "Pay fine", 490, 280),
          ],
          edges,
        },
        {
          kind: "table",
          title: "Main scenario of “Issue book”",
          headers: ["Step", "Action", "In order?"],
          rows: done.map((id, i) => [
            String(i + 1),
            FLOW.find(([f]) => f === id)![1],
            firstWrong < 0 || i < firstWrong
              ? "✓"
              : i === firstWrong
                ? "✗ something must come first"
                : "",
          ]),
        },
      ],
      readings: [
        ...score(controls, v),
        {
          id: "lines",
          label: "Lines to actors",
          value: edges.filter((e) => !e.dashed).length,
        },
        {
          id: "scenario",
          label: "Scenario in order",
          value: `${right} of ${ORDER.length}`,
        },
      ],
    };
  },
  steps: [
    {
      label: "Find the actors",
      body: "Two roles use the system: the member and the librarian. The database is part of the system, so it is not an actor. The ovals are the services. No lines are drawn yet.",
      expect: { lines: 0, right: "0 of 7" },
    },
    {
      label: "Join actors and use cases",
      body: "Ask for each oval who starts it. A member searches and reserves. The librarian searches, issues, takes back and adds books. This gives six lines.",
      set: answers(controls, "search", "reserve", "issue", "return", "add"),
      expect: { lines: 6, right: "5 of 7" },
    },
    {
      label: "Add include",
      body: "Every issue contains a check of the membership. The dashed arrow «include» goes from “Issue book” to “Verify membership”.",
      set: answers(controls, "verify"),
      expect: { right: "6 of 7" },
    },
    {
      label: "Add extend",
      body: "A fine is paid only for a late return. The dashed arrow «extend» goes from “Pay fine” to “Return book”. Note that it points the other way round.",
      set: answers(controls, "fine"),
      expect: { right: "7 of 7" },
    },
    {
      label: "Write the scenario",
      body: "The table shows the main scenario of “Issue book” in the right order. Both checks come before the loan is recorded. Press Undo to take it apart and build it again yourself. Then think of the alternatives: what happens if the limit is reached?",
      set: { flow: ORDER.join(",") },
      expect: { scenario: "6 of 6" },
    },
  ],
  observations: {
    paragraphs: [
      "The finished diagram has two actors, seven use cases and six lines.",
    ],
    table: {
      headers: ["Use case", "Actor", "Relation"],
      rows: [
        ["Search catalogue", "Member, Librarian", ""],
        ["Reserve book", "Member", ""],
        ["Issue book", "Librarian", "includes Verify membership"],
        ["Return book", "Librarian", "extended by Pay fine"],
        ["Add new book", "Librarian", ""],
      ],
    },
  },
  conclusion: [
    "A use case diagram shows who uses which service of the system, and nothing about order.",
    "Include is for what always happens, extend for what happens under a condition. The scenario describes the steps, with an alternative for each check that can fail.",
  ],
});
