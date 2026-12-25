import { modelLab } from "@/labs/model/model-lab";
import { answers, question, score } from "@/labs/model/quiz";
import {
  type Control,
  type DiagramEdge,
  type DiagramNode,
} from "@/labs/model/types";

const KINDS = [
  ["association", "Association: they know each other"],
  ["generalisation", "Generalisation: is a kind of"],
  ["composition", "Composition: is a part, dies with the whole"],
  ["aggregation", "Aggregation: belongs to, but lives on alone"],
] as const;
const PAIRS: readonly [
  id: string,
  whole: string,
  part: string,
  text: string,
  kind: string,
  why: string,
][] = [
  [
    "student",
    "member",
    "student",
    "Student and Member",
    "generalisation",
    "A student is a member with a limit of its own.",
  ],
  [
    "teacher",
    "member",
    "teacher",
    "Teacher and Member",
    "generalisation",
    "A teacher is a member too, with another limit.",
  ],
  [
    "copies",
    "book",
    "copy",
    "Copy and Book",
    "composition",
    "A copy record has no meaning when its book is deleted.",
  ],
  [
    "shelf",
    "shelf",
    "book",
    "Book and Shelf",
    "aggregation",
    "A book stands on a shelf, but it remains when the shelf is removed.",
  ],
  [
    "loan",
    "member",
    "copy",
    "Member and Copy",
    "association",
    "They are joined by a loan. Neither is a part or a kind of the other.",
  ],
];
const MESSAGES: readonly [
  id: string,
  from: string,
  to: string,
  text: string,
  back?: boolean,
][] = [
  ["m1", "desk", "control", "issue(memberNo, copyId)"],
  ["m2", "control", "member", "canBorrow()"],
  ["m3", "member", "control", "true", true],
  ["m4", "control", "copy", "setState(on loan)"],
  ["m5", "control", "loan", "create(member, copy)"],
  ["m6", "loan", "control", "due date", true],
  ["m7", "control", "desk", "show due date", true],
];
const ORDER = MESSAGES.map(([id]) => id);
const LIFE = {
  desk: ["Librarian screen", 70],
  control: ["Issue controller", 220],
  member: ["m : Member", 370],
  copy: ["c : Copy", 490],
  loan: ["l : Loan", 600],
} as const;
const controls: Control[] = [
  ...PAIRS.map(([id, , , text, kind, why]) =>
    question(id, text, KINDS, kind, why),
  ),
  {
    kind: "events",
    id: "messages",
    label: "Sequence for “Issue book”: press the messages in order",
    options: [...MESSAGES]
      .sort((a, b) => a[3].localeCompare(b[3]))
      .map(([id, , , text]) => [id, text] as const),
    value: "",
  },
];

export const classSequenceLab = modelLab({
  id: "uml-class-sequence-diagrams",
  title: "UML Class Diagram and Sequence Diagram",
  description:
    "Choose the relations between library classes, then put the messages of “Issue book” in order and see which orders cannot work.",
  tags: [
    "uml",
    "class diagram",
    "sequence diagram",
    "composition",
    "aggregation",
    "generalisation",
  ],
  aim: "To draw a class diagram with the right relations, and to model one use case as a sequence of messages between objects.",
  theory: [
    "A **class diagram** shows the classes of a program with their attributes and operations, and the relations between them. It does not change while the program runs.",
    "**Association**: objects of the two classes know each other; numbers at the ends say how many. **Generalisation** (hollow triangle at the general class): one class is a special kind of the other and inherits from it.",
    "**Aggregation** (hollow diamond at the whole): a part belongs to a whole but can exist without it. **Composition** (filled diamond): the part is created and deleted with its whole.",
    "A **sequence diagram** shows how objects work together in one scenario. Each object has a dashed lifeline, and time runs downwards. A solid arrow is a call and a dashed arrow is a return.",
    "Both diagrams must agree. If an object receives a message, its class needs an operation with that name.",
  ],
  tools: [
    ["Class diagram", "Six classes, five relations to choose"],
    ["Sequence diagram", "Five objects and seven messages"],
    ["Order check", "Finds the first message that comes too early"],
  ],
  controls,
  compute: (v) => {
    const cls = (
      id: string,
      label: string,
      x: number,
      y: number,
      a: string[],
      o: string[],
    ): DiagramNode => ({
      id,
      label,
      x,
      y,
      w: 130,
      h: 23 + a.length * 13 + 7 + o.length * 13 + 7,
      shape: "box",
      rows: [a, o],
    });
    const edges = PAIRS.flatMap(([id, whole, part]): DiagramEdge[] => {
      const kind = v[id];
      if (kind === "generalisation")
        return [{ from: part, to: whole, head: "triangle" }];
      if (kind === "composition")
        return [
          {
            from: whole,
            to: part,
            head: "none",
            tail: "diamond",
            toLabel: "1..*",
          },
        ];
      if (kind === "aggregation")
        return [
          {
            from: whole,
            to: part,
            head: "none",
            tail: "open-diamond",
            toLabel: "*",
          },
        ];
      if (kind === "association")
        return [
          {
            from: whole,
            to: part,
            head: "none",
            fromLabel: "1",
            toLabel: "*",
            label: id === "loan" ? "loan" : undefined,
          },
        ];
      return [];
    });
    const sent = String(v.messages).split(",").filter(Boolean);
    const wrongAt = sent.findIndex((m, i) => m !== ORDER[i]);
    const shown = sent.slice(0, 9);
    const y = (i: number) => 92 + i * 32;
    const bottom = 390;
    const lifelines = Object.entries(LIFE);
    return {
      views: [
        {
          kind: "diagram",
          title: "Class diagram",
          width: 660,
          height: 280,
          nodes: [
            cls(
              "member",
              "Member",
              110,
              60,
              ["memberNo", "name"],
              ["canBorrow()"],
            ),
            cls("student", "Student", 80, 220, ["programme"], ["limit() = 4"]),
            cls(
              "teacher",
              "Teacher",
              230,
              220,
              ["department"],
              ["limit() = 10"],
            ),
            cls("copy", "Copy", 380, 60, ["copyId", "state"], ["setState()"]),
            cls("book", "Book", 580, 60, ["isbn", "title"], ["addCopy()"]),
            cls("shelf", "Shelf", 580, 220, ["shelfNo"], ["books()"]),
          ],
          edges,
        },
        {
          kind: "diagram",
          title: "Sequence diagram “Issue book”",
          width: 670,
          height: 400,
          nodes: [
            ...lifelines.flatMap(([id, [label, x]]): DiagramNode[] => [
              { id, label, x, y: 30, w: 104, h: 40, shape: "box" },
              { id: `${id}-end`, x, y: bottom, w: 2, h: 2, shape: "text" },
            ]),
            ...shown.flatMap((m, i): DiagramNode[] => {
              const [, from, to] = MESSAGES.find(([id]) => id === m)!;
              return [from, to].map((who, k) => ({
                id: `${i}-${k}`,
                x: LIFE[who as "desk"][1],
                y: y(i),
                w: 2,
                h: 2,
                shape: "text",
              }));
            }),
          ],
          edges: [
            ...lifelines.map(([id]): DiagramEdge => ({
              from: id,
              to: `${id}-end`,
              dashed: true,
              head: "none",
              tone: "faint",
            })),
            ...shown.map((m, i): DiagramEdge => {
              const [, , , label, back] = MESSAGES.find(([id]) => id === m)!;
              return {
                from: `${i}-0`,
                to: `${i}-1`,
                label: `${i + 1}: ${label}`,
                dashed: back,
                tone: wrongAt < 0 || i < wrongAt ? undefined : "wrong",
              };
            }),
          ],
        },
      ],
      readings: [
        ...score(controls, v),
        {
          id: "order",
          label: "Messages in order",
          value: `${wrongAt < 0 ? sent.length : wrongAt} of ${ORDER.length}`,
        },
        {
          id: "check",
          label: "Sequence",
          value:
            wrongAt >= 0
              ? `message ${wrongAt + 1} comes too early`
              : sent.length === ORDER.length
                ? "complete"
                : "not complete",
        },
      ],
    };
  },
  steps: [
    {
      label: "Look at the classes",
      body: "The six classes are drawn with their attributes and operations but without relations. For each pair ask: is it a kind of, a part of, or does it only know the other?",
      expect: { right: "0 of 5" },
    },
    {
      label: "Find the generalisations",
      body: "“A student is a member” and “a teacher is a member” are true sentences. Both get an arrow with a hollow triangle. They inherit the number, the name and canBorrow(), and each sets its own limit.",
      set: answers(controls, "student", "teacher"),
      expect: { right: "2 of 5" },
    },
    {
      label: "Separate the two kinds of part",
      body: "Delete a book from the catalogue and its copy records go too: composition, filled diamond. Remove a shelf and its books are put elsewhere: aggregation, hollow diamond.",
      set: answers(controls, "copies", "shelf"),
      expect: { right: "4 of 5" },
    },
    {
      label: "Join member and copy",
      body: "A member is no part and no kind of a copy. They are joined by a loan, a plain association: one member, many copies.",
      set: answers(controls, "loan"),
      expect: { right: "5 of 5" },
    },
    {
      label: "Try a wrong order",
      body: "The sequence starts with issue(), and then creates the loan at once. That is too early: nobody has asked whether the member can borrow. The message is marked in red.",
      set: { messages: "m1,m5" },
      expect: { order: "1 of 7", check: "message 2 comes too early" },
    },
    {
      label: "Complete the sequence",
      body: "First the check canBorrow() and its answer, then the change of the copy, then the loan, and last the due date on the screen. Each call matches an operation in the class diagram. Undo it and build it again yourself.",
      set: { messages: ORDER.join(",") },
      expect: { order: "7 of 7", check: "complete" },
    },
  ],
  observations: {
    paragraphs: ["The relations in the finished class diagram."],
    table: {
      headers: ["Classes", "Relation", "Test sentence"],
      rows: [
        [
          "Student, Teacher – Member",
          "generalisation",
          "A student is a member.",
        ],
        ["Book – Copy", "composition", "No book, no copy record."],
        ["Shelf – Book", "aggregation", "The book stays when the shelf goes."],
        ["Member – Copy", "association", "A member borrows copies."],
      ],
    },
  },
  conclusion: [
    "A class diagram shows the structure, a sequence diagram the behaviour in one scenario. Each message must be an operation of the class that receives it.",
    "Composition and aggregation differ in one question: does the part survive the whole?",
  ],
});
