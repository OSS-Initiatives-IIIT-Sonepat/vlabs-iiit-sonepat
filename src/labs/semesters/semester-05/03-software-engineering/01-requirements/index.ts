import { modelLab } from "@/labs/model/model-lab";
import { answers, question, score } from "@/labs/model/quiz";
import { type Control } from "@/labs/model/types";

const KIND = [
  ["functional", "Functional requirement"],
  ["non-functional", "Non-functional requirement"],
  ["none", "Not a requirement"],
] as const;
const STATEMENTS: readonly [
  id: string,
  text: string,
  kind: string,
  why: string,
][] = [
  [
    "s1",
    "The institute was founded in 2014 and has 1200 students.",
    "none",
    "This is background. The system does nothing with it.",
  ],
  [
    "s2",
    "A member can search the catalogue by title, author or ISBN.",
    "functional",
    "It names a function with inputs and a result.",
  ],
  [
    "s3",
    "Search results appear within 2 seconds with 100 users online.",
    "non-functional",
    "It limits how fast the search must be, not what it does.",
  ],
  [
    "s4",
    "The librarian issues a copy to a member and records the due date.",
    "functional",
    "Issuing is a service with inputs, a stored record and an output.",
  ],
  [
    "s5",
    "A student may hold at most 4 books and a teacher at most 10.",
    "functional",
    "This is a rule that the issue function must enforce.",
  ],
  [
    "s6",
    "Passwords are stored only in hashed form.",
    "non-functional",
    "This is a security quality of the whole system.",
  ],
  [
    "s7",
    "The system computes a fine of ₹1 for each day a book is late.",
    "functional",
    "It defines a calculation: days late in, fine out.",
  ],
  [
    "s8",
    "The system is available 99.5 % of the time during working hours.",
    "non-functional",
    "Availability is a quality with a measurable limit.",
  ],
  [
    "s9",
    "The present librarian prefers tea to coffee.",
    "none",
    "It has nothing to do with the system.",
  ],
];
const controls: Control[] = [
  ...STATEMENTS.map(([id, text, kind, why]) =>
    question(id, `${id.slice(1)}. ${text}`, KIND, kind, why),
  ),
  question(
    "vague",
    "The draft also says “The system should be easy to use”. Which version can be tested?",
    [
      ["a", "The system must be very easy to use."],
      [
        "b",
        "A new member can reserve a book within 3 minutes without help, in 9 of 10 trials.",
      ],
      ["c", "The system must have a modern, friendly screen."],
    ],
    "b",
    "It states a task, a limit and how to measure it. The others are opinions.",
  ),
];

export const requirementsLab = modelLab({
  id: "identifying-requirements",
  title: "Identifying Requirements from a Problem Statement",
  description:
    "Read the problem statement of a library system, sort its sentences into functional and non-functional requirements, and build the requirements list.",
  tags: [
    "requirements",
    "srs",
    "functional",
    "non-functional",
    "software engineering",
  ],
  aim: "To identify the functional and non-functional requirements in a problem statement and to write them so that they can be tested.",
  theory: [
    "A **requirement** states what a system must do, or how well it must do it. Requirements are collected in the software requirements specification (SRS), which the customer agrees to and against which the product is tested.",
    "A **functional requirement** describes a service: it has inputs, an action and an output, such as *issue a book*. Business rules that a service must enforce belong here too.",
    "A **non-functional requirement** limits how the system works: speed, security, availability, usability, or the platform it must run on. It usually applies to many functions at once.",
    "A problem statement also contains background that is no requirement. To find the functions, look for the verbs and ask who starts the action and what the result is.",
    "A good requirement is clear, complete, consistent with the others, and **verifiable**: there must be a test that shows whether it is met. Words such as *fast*, *easy* and *modern* fail that test.",
  ],
  tools: [
    ["Problem statement", "Library information system, nine sentences"],
    ["Classification sheet", "Functional, non-functional, or no requirement"],
    ["Requirements list", "Built from your classification"],
  ],
  controls,
  compute: (v) => {
    const of = (kind: string) => STATEMENTS.filter(([id]) => v[id] === kind);
    const rows = (kind: string, prefix: string) =>
      of(kind).map(([, text], i) => [`${prefix}${i + 1}`, text]);
    const open = STATEMENTS.filter(([id]) => v[id] === "");
    return {
      views: [
        {
          kind: "text",
          title: "Problem statement (coloured once sorted)",
          lines: STATEMENTS.map(([id, text]) => ({
            text: `${id.slice(1)}. ${text}`,
            tone:
              v[id] === "functional"
                ? "active"
                : v[id] === "non-functional"
                  ? "done"
                  : v[id] === "none"
                    ? "faint"
                    : undefined,
          })),
        },
        {
          kind: "table",
          title: "Functional requirements",
          headers: ["No.", "Requirement"],
          rows: rows("functional", "R"),
        },
        {
          kind: "table",
          title: "Non-functional requirements",
          headers: ["No.", "Requirement"],
          rows: [
            ...rows("non-functional", "N"),
            ...(v.vague === "b"
              ? [
                  [
                    `N${of("non-functional").length + 1}`,
                    "A new member can reserve a book within 3 minutes without help, in 9 of 10 trials.",
                  ],
                ]
              : []),
          ],
        },
      ],
      readings: [
        ...score(controls, v),
        {
          id: "functional",
          label: "Functional",
          value: of("functional").length,
        },
        {
          id: "quality",
          label: "Non-functional",
          value: of("non-functional").length,
        },
        { id: "open", label: "Sentences left", value: open.length },
      ],
    };
  },
  steps: [
    {
      label: "Read the statement",
      body: "Read the nine sentences. Underline in your mind who does something, and what comes out. Nothing has been sorted yet.",
      expect: { open: 9, right: "0 of 10" },
    },
    {
      label: "Remove the background",
      body: "Sentences 1 and 9 would not change the program if they were different. They are set to “not a requirement”.",
      set: answers(controls, "s1", "s9"),
      expect: { open: 7, right: "2 of 10" },
    },
    {
      label: "Find the functions",
      body: "Look for actions with a result: search, issue, compute a fine. The limit of 4 or 10 books is a rule that the issue function checks, so it is functional too. Sentences 2, 4, 5 and 7 are now in the list.",
      set: answers(controls, "s2", "s4", "s5", "s7"),
      expect: { functional: 4, open: 3, right: "6 of 10" },
    },
    {
      label: "Find the qualities",
      body: "What remains describes how well the system works: response time, security and availability. Each has a limit or a condition that can be checked.",
      set: answers(controls, "s3", "s6", "s8"),
      expect: { quality: 3, open: 0, right: "9 of 10" },
    },
    {
      label: "Repair a vague requirement",
      body: "“Easy to use” cannot be tested. Choose the version with a task, a limit and a measurement in the last question. Press “Check answers” to read the reason for every choice.",
      set: answers(controls, "vague"),
      expect: { right: "10 of 10" },
    },
  ],
  observations: {
    paragraphs: [
      "The statement contains four functional and three non-functional requirements, and one vague wish that becomes a fourth.",
    ],
    table: {
      headers: ["Class", "Sentences"],
      rows: [
        ["Functional", "2, 4, 5, 7"],
        ["Non-functional", "3, 6, 8"],
        ["No requirement", "1, 9"],
      ],
    },
  },
  conclusion: [
    "Functional requirements say what the system does; non-functional ones say how well. Background sentences belong to neither.",
    "Every requirement must be written so that a test can decide whether it is met.",
  ],
});
