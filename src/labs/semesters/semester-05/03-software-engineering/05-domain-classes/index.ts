import { modelLab } from "@/labs/model/model-lab";
import { answers, question, score } from "@/labs/model/quiz";
import { type Control, type DiagramNode } from "@/labs/model/types";

const ROLES = [
  ["class", "Class"],
  ["attribute", "Attribute of a class"],
  ["same", "Same as another noun"],
  ["outside", "Outside the system"],
] as const;
const NOUNS: readonly [id: string, noun: string, role: string, why: string][] =
  [
    ["member", "member", "class", "The system keeps data about each member."],
    [
      "reader",
      "reader",
      "same",
      "The text uses it for the same person as member.",
    ],
    ["name", "name", "attribute", "It is one value that describes a member."],
    ["book", "book", "class", "It has its own data: title, ISBN, authors."],
    ["title", "title", "attribute", "It is one value that describes a book."],
    [
      "copy",
      "copy",
      "class",
      "It has a number and a state, and it is what is lent.",
    ],
    [
      "loan",
      "loan",
      "class",
      "It joins a member and a copy and has its own dates.",
    ],
    ["due", "due date", "attribute", "It is one value of a loan."],
    [
      "fine",
      "fine",
      "class",
      "It has an amount and a paid mark, and it outlives the loan.",
    ],
    [
      "building",
      "building",
      "outside",
      "The system stores nothing about the building.",
    ],
  ];
const controls: Control[] = [
  ...NOUNS.map(([id, noun, role, why]) =>
    question(id, `“${noun}”`, ROLES, role, why),
  ),
  question(
    "resp",
    "Which class should compute the number of days a loan is late?",
    [
      ["member", "Member"],
      ["copy", "Copy"],
      ["loan", "Loan"],
      ["fine", "Fine"],
    ],
    "loan",
    "Give a task to the class that has the data. The due date is in Loan.",
  ),
];
const BOXES: readonly [
  id: string,
  label: string,
  x: number,
  y: number,
  attributes: string[],
  operations: string[],
][] = [
  ["member", "Member", 100, 75, ["memberNo"], ["canBorrow()"]],
  ["loan", "Loan", 310, 75, ["issueDate"], []],
  ["copy", "Copy", 520, 75, ["copyNo", "state"], []],
  ["fine", "Fine", 310, 225, ["amount", "paid"], ["pay()"]],
  ["book", "Book", 520, 225, ["isbn", "author"], []],
];
const OWNER: Record<string, [string, string]> = {
  name: ["member", "name"],
  title: ["book", "title"],
  due: ["loan", "dueDate"],
};
const LINKS = [
  ["member", "loan"],
  ["loan", "copy"],
  ["loan", "fine"],
  ["copy", "book"],
] as const;

export const domainClassesLab = modelLab({
  id: "identifying-domain-classes",
  title: "Identifying Domain Classes from a Problem Statement",
  description:
    "Collect the nouns of a problem statement, decide which are classes, attributes, synonyms or outside the system, and watch the domain model take shape.",
  tags: [
    "domain model",
    "classes",
    "noun analysis",
    "object-oriented analysis",
    "attributes",
  ],
  aim: "To find the domain classes and their attributes in a problem statement by noun analysis.",
  theory: [
    "The **domain model** shows the important things of a problem and how they are connected, before any program is designed. Each kind of thing becomes a **class**.",
    "**Noun analysis** starts with a list of all nouns in the text. Then every noun is tested. If the system must keep several data about it, it is a class. If it is a single value, it is an **attribute** of a class.",
    "Nouns that mean the same as another are dropped, and so are those outside the system. Actions, such as *borrow*, are not classes, but an event about which data are kept, such as a *loan*, is one.",
    "Tasks are then given to classes. The usual rule is that the class that has the data needed for a task also does the task (information expert).",
    "**Problem statement.** A *member* of the library, or *reader*, has a number and a *name*. A *book* has a *title*, and the library may own more than one *copy* of it. When a member takes a copy, a *loan* is recorded with a *due date*. If the copy comes back late, a *fine* must be paid at the desk in the main *building*.",
  ],
  tools: [
    ["Problem statement", "Last paragraph of the theory"],
    ["Noun list", "Ten nouns to be sorted"],
    ["Domain model", "Drawn from your answers"],
  ],
  controls,
  compute: (v) => {
    const shown = BOXES.filter(([id]) => v[id] === "class");
    const names = new Set(shown.map(([id]) => id));
    const extra = ["reader", "name", "title", "due", "building"].filter(
      (id) => v[id] === "class",
    );
    const boxes: DiagramNode[] = shown.map(
      ([id, label, x, y, attributes, operations]) => {
        const a = [
          ...attributes,
          ...Object.entries(OWNER)
            .filter(
              ([noun, [owner]]) => owner === id && v[noun] === "attribute",
            )
            .map(([, [, n]]) => n),
        ];
        const o = [...operations, ...(v.resp === id ? ["daysLate()"] : [])];
        return {
          id,
          label,
          x,
          y,
          w: 130,
          h: 23 + a.length * 13 + 7 + Math.max(o.length, 1) * 13 + 7,
          shape: "box",
          rows: [a, o],
        };
      },
    );
    const wrong: DiagramNode[] = extra.map((id, i) => ({
      id: `x-${id}`,
      x: 60 + i * 84,
      y: 330,
      w: 78,
      h: 36,
      shape: "box",
      label: NOUNS.find(([n]) => n === id)![1],
      tone: "faint",
    }));
    return {
      views: [
        {
          kind: "diagram",
          title: "Domain model so far",
          width: 620,
          height: 360,
          nodes: [
            ...boxes,
            ...wrong,
            ...(boxes.length + wrong.length
              ? []
              : [
                  {
                    id: "empty",
                    x: 310,
                    y: 150,
                    w: 300,
                    h: 40,
                    shape: "text",
                    label: "No classes yet. Sort the nouns.",
                  } as const,
                ]),
          ],
          edges: LINKS.filter(([a, b]) => names.has(a) && names.has(b)).map(
            ([from, to]) => ({ from, to, head: "none" }),
          ),
        },
        {
          kind: "table",
          title: "Noun list",
          headers: ["Noun", "Your decision"],
          rows: NOUNS.map(([id, noun]) => [
            noun,
            ROLES.find(([r]) => r === v[id])?.[1] ?? "open",
          ]),
        },
      ],
      readings: [
        ...score(controls, v),
        { id: "classes", label: "Classes", value: shown.length + extra.length },
      ],
    };
  },
  steps: [
    {
      label: "Collect the nouns",
      body: "Read the problem statement in the theory again. Its ten nouns are listed beside the diagram. None of them has been sorted.",
      expect: { classes: 0, right: "0 of 11" },
    },
    {
      label: "Drop what is not needed",
      body: "“Reader” is another word for member. The building is mentioned, but the system stores nothing about it. Both are dropped.",
      set: answers(controls, "reader", "building"),
      expect: { right: "2 of 11", classes: 0 },
    },
    {
      label: "Find the classes",
      body: "Ask of each remaining noun: does the system keep several data about it? Member, book, copy, loan and fine pass. A loan is an event, but it has data of its own, so it is a class.",
      set: answers(controls, "member", "book", "copy", "loan", "fine"),
      expect: { right: "7 of 11", classes: 5 },
    },
    {
      label: "Place the attributes",
      body: "Name, title and due date are single values. Each one appears in the class that it describes. Try to call one of them a class: it stands alone at the bottom with no data in it.",
      set: answers(controls, "name", "title", "due"),
      expect: { right: "10 of 11", classes: 5 },
    },
    {
      label: "Give out a task",
      body: "Computing the days late needs the due date. Loan has it, so Loan gets daysLate(). If Member did it, Member would have to ask Loan for its data.",
      set: answers(controls, "resp"),
      expect: { right: "11 of 11" },
    },
  ],
  observations: {
    paragraphs: ["Ten nouns give five classes."],
    table: {
      headers: ["Result", "Nouns"],
      rows: [
        ["Classes", "member, book, copy, loan, fine"],
        ["Attributes", "name (Member), title (Book), due date (Loan)"],
        ["Dropped", "reader (same as member), building (outside)"],
      ],
    },
  },
  conclusion: [
    "Noun analysis gives the candidates; the question “does the system keep several data about it?” separates classes from attributes.",
    "The same noun can be a class in one system and an attribute in another. The problem decides.",
  ],
});
