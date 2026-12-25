import { modelLab } from "@/labs/model/model-lab";
import { answers, question, score } from "@/labs/model/quiz";
import {
  type Control,
  type DiagramEdge,
  type DiagramNode,
} from "@/labs/model/types";

const CARD = [
  ["1:1", "1 : 1"],
  ["1:N", "1 : N"],
  ["N:1", "N : 1"],
  ["M:N", "M : N"],
] as const;
const controls: Control[] = [
  question(
    "bookKey",
    "Primary key of Book",
    [
      ["title", "title"],
      ["isbn", "isbn"],
      ["year", "year"],
    ],
    "isbn",
    "Two books can share a title or a year. The ISBN is unique.",
  ),
  question(
    "copy",
    "The library owns several copies of a book, numbered 1, 2, 3 for each book. Copy is",
    [
      ["strong", "a strong entity"],
      ["weak", "a weak entity of Book"],
      ["attribute", "an attribute of Book"],
    ],
    "weak",
    "Copy number 2 means nothing without its book, so its key is borrowed from Book.",
  ),
  question(
    "writes",
    "Author writes Book (author : book)",
    CARD,
    "M:N",
    "An author can write many books, and a book can have several authors.",
  ),
  question(
    "has",
    "Book has Copy (book : copy)",
    CARD,
    "1:N",
    "A book has many copies, and each copy belongs to one book.",
  ),
  question(
    "borrows",
    "Member borrows Copy, current loans only (member : copy)",
    CARD,
    "1:N",
    "A member can hold many copies, but a copy is with one member at a time.",
  ),
  question(
    "due",
    "The due date is an attribute of",
    [
      ["member", "Member"],
      ["copy", "Book"],
      ["borrows", "the relationship borrows"],
    ],
    "borrows",
    "It exists only while a certain member holds a certain copy.",
  ),
];

export const erModellingLab = modelLab({
  id: "er-modelling",
  title: "E-R Modelling from a Problem Statement",
  description:
    "Choose keys, a weak entity and cardinalities for a library database. The E-R diagram and the relational tables follow from your choices.",
  tags: [
    "er diagram",
    "entity",
    "relationship",
    "cardinality",
    "weak entity",
    "database",
  ],
  aim: "To draw an entity-relationship diagram from a problem statement and to turn it into relational tables.",
  theory: [
    "An **entity** is a thing about which data are kept, such as a book. Its **attributes** describe it, and the **primary key** is the attribute that identifies each one. In a diagram an entity is a rectangle, an attribute an oval, and a key is underlined.",
    "A **relationship** joins entities and is drawn as a diamond. Its **cardinality** says how many of one can go with how many of the other: 1 : 1, 1 : N or M : N. A relationship can have attributes of its own.",
    "A **weak entity** has no key of its own. It is identified by a partial key together with the key of its owner. It is drawn with a double border, and so is the relationship to its owner.",
    "Rules for the tables: every entity becomes a table. A 1 : N relationship becomes a foreign key on the N side. An M : N relationship becomes a table whose key joins both keys.",
    "**Problem statement.** The library keeps the ISBN, title and year of each book, and its authors. It owns several copies of a book. A member with a number and a name can borrow copies, each until a due date.",
  ],
  tools: [
    ["Problem statement", "Library database, last paragraph of the theory"],
    ["E-R diagram", "Drawn from your answers"],
    ["Schema", "Relational tables that follow from the diagram"],
  ],
  controls,
  compute: (v) => {
    const [one, two] = [
      (c: unknown) => String(c).split(":")[0] || "?",
      (c: unknown) => String(c).split(":")[1] ?? "?",
    ];
    const weak = v.copy === "weak";
    const attr = (
      id: string,
      label: string,
      x: number,
      y: number,
      key = false,
    ): DiagramNode => ({
      id,
      x,
      y,
      w: 84,
      h: 32,
      shape: "oval",
      label,
      underline: key,
    });
    const entity = (
      id: string,
      label: string,
      x: number,
      y: number,
      double = false,
    ): DiagramNode => ({
      id,
      x,
      y,
      w: 100,
      h: 44,
      shape: double ? "double-box" : "box",
      label,
    });
    const rel = (
      id: string,
      label: string,
      x: number,
      y: number,
      double = false,
    ): DiagramNode => ({
      id,
      x,
      y,
      w: 104,
      h: 58,
      shape: double ? "double-diamond" : "diamond",
      label,
    });
    const nodes: DiagramNode[] = [
      entity("author", "Author", 80, 90),
      attr("aid", "author_id", 60, 25, true),
      attr("aname", "name", 80, 160),
      rel("writes", "writes", 215, 90),
      entity("book", "Book", 350, 90),
      attr("isbn", "isbn", 260, 25, v.bookKey === "isbn"),
      attr("title", "title", 355, 25, v.bookKey === "title"),
      attr("year", "year", 450, 25, v.bookKey === "year"),
      entity("member", "Member", 80, 290),
      attr("mid", "member_no", 60, 225, true),
      attr("mname", "name", 80, 360),
      ...(v.copy === "attribute"
        ? [attr("copy", "copy", 350, 290)]
        : [
            rel("has", "has", 350, 190, weak),
            entity("copy", "Copy", 350, 290, weak),
            attr("cno", weak ? "copy_no" : "copy_id", 350, 360, !weak),
          ]),
      rel("borrows", "borrows", 215, 290),
      ...(v.due
        ? [
            attr(
              "due",
              "due_date",
              v.due === "member" ? 175 : v.due === "copy" ? 465 : 215,
              v.due === "copy" ? 130 : 360,
            ),
          ]
        : []),
    ];
    const plain = (
      from: string,
      to: string,
      toLabel?: string,
    ): DiagramEdge => ({ from, to, head: "none", toLabel });
    const edges: DiagramEdge[] = [
      plain("aid", "author"),
      plain("aname", "author"),
      plain("isbn", "book"),
      plain("title", "book"),
      plain("year", "book"),
      plain("mid", "member"),
      plain("mname", "member"),
      plain("writes", "author", v.writes ? one(v.writes) : "?"),
      plain("writes", "book", v.writes ? two(v.writes) : "?"),
      ...(v.copy === "attribute"
        ? [plain("copy", "book")]
        : [
            plain("has", "book", v.has ? one(v.has) : "?"),
            plain("has", "copy", v.has ? two(v.has) : "?"),
            plain("cno", "copy"),
          ]),
      plain("borrows", "member", v.borrows ? one(v.borrows) : "?"),
      plain("borrows", "copy", v.borrows ? two(v.borrows) : "?"),
      ...(v.due
        ? [plain("due", v.due === "copy" ? "book" : String(v.due))]
        : []),
    ];
    // tables by the rules in the theory
    const key = String(v.bookKey || "?");
    const copyKey = weak ? `${key}, copy_no` : "copy_id";
    const tables: string[] = [
      `Author(author_id*, name)`,
      `Book(${["isbn", "title", "year"].map((a) => (a === key ? `${a}*` : a)).join(", ")}${v.due === "copy" ? ", due_date" : ""}${v.copy === "attribute" ? ", copy" : ""}${v.writes === "1:N" ? ", author_id → Author" : ""})`,
      `Member(member_no*, name${v.due === "member" ? ", due_date" : ""})`,
    ];
    if (v.writes === "M:N")
      tables.push(`Writes(author_id* → Author, ${key}* → Book)`);
    if (v.copy === "weak" || v.copy === "strong") {
      const extra = [
        ...(weak ? [] : v.has === "1:N" ? [`${key} → Book`] : []),
        ...(v.borrows === "1:N"
          ? ["member_no → Member", ...(v.due === "borrows" ? ["due_date"] : [])]
          : []),
      ];
      tables.push(
        `Copy(${weak ? `${key}* → Book, copy_no*` : "copy_id*"}${extra.length ? `, ${extra.join(", ")}` : ""})`,
      );
      if (v.borrows === "M:N")
        tables.push(
          `Borrows(member_no* → Member, ${copyKey} → Copy${v.due === "borrows" ? ", due_date" : ""})`,
        );
    }
    return {
      views: [
        {
          kind: "diagram",
          title: "E-R diagram (? = still to choose)",
          width: 530,
          height: 385,
          nodes,
          edges,
        },
        {
          kind: "text",
          title: "Tables: * is part of the key, → is a foreign key",
          mono: true,
          lines: tables.map((text) => ({ text })),
        },
      ],
      readings: [
        ...score(controls, v),
        { id: "tables", label: "Tables", value: tables.length },
      ],
    };
  },
  steps: [
    {
      label: "Find entities and attributes",
      body: "The nouns that need data of their own are Author, Book, Copy and Member. Their attributes are drawn as ovals. The question marks show what is still open.",
      expect: { right: "0 of 6", tables: 3 },
    },
    {
      label: "Choose the key of Book",
      body: "A key must be different for every book and must not change. Only the ISBN does this. It is now underlined.",
      set: answers(controls, "bookKey"),
      expect: { right: "1 of 6" },
    },
    {
      label: "Find the weak entity",
      body: "Copies are numbered from 1 for each book, so a copy number alone identifies nothing. Copy is a weak entity: its border is double and its key contains the ISBN.",
      set: answers(controls, "copy", "has"),
      expect: { right: "3 of 6", tables: 4 },
    },
    {
      label: "Set the cardinalities",
      body: "Ask each question in both directions: how many books for one author, and how many authors for one book? “Many” both ways gives M : N and a table of its own, Writes. For current loans, one member holds many copies: 1 : N, a foreign key in Copy.",
      set: answers(controls, "writes", "borrows"),
      expect: { right: "5 of 6", tables: 5 },
    },
    {
      label: "Place the due date",
      body: "The due date belongs neither to the member nor to the book, but to the loan. It is an attribute of the relationship and moves into the table that holds the foreign key. Now try M : N for borrows and see which table appears.",
      set: answers(controls, "due"),
      expect: { right: "6 of 6", tables: 5 },
    },
  ],
  observations: {
    paragraphs: ["The finished model gives five tables."],
    table: {
      headers: ["Table", "Key", "Foreign keys"],
      rows: [
        ["Author", "author_id", ""],
        ["Book", "isbn", ""],
        ["Member", "member_no", ""],
        ["Writes", "author_id, isbn", "author_id, isbn"],
        ["Copy", "isbn, copy_no", "isbn, member_no"],
      ],
    },
  },
  conclusion: [
    "Entities, keys and cardinalities come from the sentences of the problem statement, read in both directions.",
    "Once the diagram is right, the tables follow by rule: a foreign key for 1 : N and a separate table for M : N.",
  ],
});
