import { modelLab } from "@/labs/model/model-lab";

/** The specification: marks 0 to 100 are valid, 50 and above pass. */
const spec = (m: number) =>
  m < 0 || m > 100 ? "invalid" : m >= 50 ? "pass" : "fail";
export const MUTANTS: readonly [
  name: string,
  fault: string,
  run: (m: number) => string,
][] = [
  [
    "V1",
    "m <= 0 is invalid",
    (m) => (m <= 0 || m > 100 ? "invalid" : m >= 50 ? "pass" : "fail"),
  ],
  [
    "V2",
    "m < −1 is invalid",
    (m) => (m < -1 || m > 100 ? "invalid" : m >= 50 ? "pass" : "fail"),
  ],
  [
    "V3",
    "m > 50 passes",
    (m) => (m < 0 || m > 100 ? "invalid" : m > 50 ? "pass" : "fail"),
  ],
  [
    "V4",
    "m >= 49 passes",
    (m) => (m < 0 || m > 100 ? "invalid" : m >= 49 ? "pass" : "fail"),
  ],
  [
    "V5",
    "m >= 100 is invalid",
    (m) => (m < 0 || m >= 100 ? "invalid" : m >= 50 ? "pass" : "fail"),
  ],
  [
    "V6",
    "no check for m > 100",
    (m) => (m < 0 ? "invalid" : m >= 50 ? "pass" : "fail"),
  ],
];
const CLASSES: readonly [string, (m: number) => boolean][] = [
  ["m < 0", (m) => m < 0],
  ["0 to 49", (m) => m >= 0 && m < 50],
  ["50 to 100", (m) => m >= 50 && m <= 100],
  ["m > 100", (m) => m > 100],
];
const VALUES = [-20, -1, 0, 25, 49, 50, 75, 100, 101, 150];
const word = (m: number) => String(m).replace("-", "−");

export const testSuitesLab = modelLab({
  id: "designing-test-suites",
  title: "Designing Test Suites",
  description:
    "Choose inputs by equivalence classes and boundary values, and see how many of six faulty versions of a program your test suite finds.",
  tags: [
    "testing",
    "equivalence partitioning",
    "boundary value analysis",
    "test case",
    "mutation testing",
  ],
  aim: "To design a black-box test suite with equivalence partitioning and boundary value analysis, and to measure how many faults it finds.",
  theory: [
    "A **test case** consists of an input, the expected output and the output actually obtained. A **test suite** is a set of test cases for one unit. The expected output must come from the specification, never from the program.",
    "Testing all inputs is impossible, so inputs are chosen. **Equivalence partitioning** divides them into classes that the program should treat alike, valid and invalid, and takes one value from each.",
    "**Boundary value analysis** adds the values on both sides of each border between classes, because most mistakes are made there: < instead of <=, or a limit that is off by one.",
    "How good is a suite? Plant small faults in the program, one at a time, and count how many versions the suite rejects. This is **mutation testing**.",
    "**Specification.** The function result(m) takes whole marks. It returns *invalid* for m below 0 or above 100, *pass* for 50 and above, and *fail* otherwise.",
  ],
  tools: [
    ["Specification", "result(m), last paragraph of the theory"],
    ["Correct program", "Follows the specification"],
    ["Faulty versions", "V1 to V6, one fault in each"],
    ["Test bench", "Ten inputs to choose from"],
  ],
  controls: [
    {
      kind: "events",
      id: "tests",
      label: "Add an input m to the suite",
      options: VALUES.map((m) => [String(m), word(m)] as const),
      value: "",
    },
  ],
  compute: (v) => {
    const suite = [
      ...new Set(String(v.tests).split(",").filter(Boolean).map(Number)),
    ].sort((a, b) => a - b);
    const covered = CLASSES.filter(([, has]) => suite.some(has));
    const killers = MUTANTS.map(([, , run]) =>
      suite.filter((m) => run(m) !== spec(m)),
    );
    const found = killers.filter((k) => k.length).length;
    return {
      views: [
        {
          kind: "table",
          title: "Test suite: ✗ marks a version that gives a wrong output",
          headers: [
            "Input m",
            "Expected",
            "Correct program",
            ...MUTANTS.map(([n]) => n),
          ],
          rows: suite.map((m) => [
            word(m),
            spec(m),
            `✓ ${spec(m)}`,
            ...MUTANTS.map(([, , run]) =>
              run(m) === spec(m) ? "✓" : `✗ ${run(m)}`,
            ),
          ]),
        },
        {
          kind: "table",
          title: "Faulty versions",
          headers: ["Version", "Fault", "Found by"],
          rows: MUTANTS.map(([n, fault], i) => [
            n,
            fault,
            killers[i].map(word).join(", ") || "not found",
          ]),
          marked: MUTANTS.flatMap((_, i) => (killers[i].length ? [i] : [])),
        },
        {
          kind: "table",
          title: "Equivalence classes",
          headers: ["Class", "Expected", "Inputs in the suite"],
          rows: CLASSES.map(([name, has], i) => [
            name.replace("-", "−"),
            ["invalid", "fail", "pass", "invalid"][i],
            suite.filter(has).map(word).join(", ") || "none",
          ]),
        },
      ],
      readings: [
        { id: "size", label: "Test cases", value: suite.length },
        {
          id: "classes",
          label: "Classes covered",
          value: `${covered.length} of 4`,
        },
        {
          id: "found",
          label: "Faults found",
          value: `${found} of ${MUTANTS.length}`,
        },
      ],
    };
  },
  steps: [
    {
      label: "Read the specification",
      body: "Write down the classes: below 0, 0 to 49, 50 to 100, above 100. Two are valid and two invalid. The suite is still empty, so none of the six faulty versions has been found.",
      expect: { size: 0, classes: "0 of 4", found: "0 of 6" },
    },
    {
      label: "Take one value from each class",
      body: "Use −20, 25, 75 and 150, each from the middle of its class. All four classes are covered. Yet only V6, which forgot the upper limit altogether, is found.",
      set: { tests: "-20,25,75,150" },
      expect: { size: 4, classes: "4 of 4", found: "1 of 6" },
    },
    {
      label: "Test the border at 50",
      body: "Add 49 and 50. V3 fails a student with exactly 50 marks, and V4 passes one with 49. Neither value finds both.",
      set: { tests: "-20,25,75,150,49,50" },
      expect: { size: 6, found: "3 of 6" },
    },
    {
      label: "Test the outer borders",
      body: "Add −1 and 0 at the lower end, and 100 and 101 at the upper end. V1, V2 and V5 are found too: all six.",
      set: { tests: "-20,25,75,150,49,50,-1,0,100,101" },
      expect: { size: 10, found: "6 of 6" },
    },
    {
      label: "Remove what is not needed",
      body: "Keep only the six boundary values. They still cover all classes and find all faults. A smaller suite with the same power is better: it is quicker to run and to maintain.",
      set: { tests: "-1,0,49,50,100,101" },
      expect: { size: 6, classes: "4 of 4", found: "6 of 6" },
    },
  ],
  observations: {
    paragraphs: [
      "Six boundary values find every fault; four values from the middle of the classes find one.",
    ],
    table: {
      headers: ["Suite", "Cases", "Classes", "Faults found"],
      rows: [
        ["Middle of each class", "4", "4 of 4", "1 of 6"],
        ["The same with 49 and 50", "6", "4 of 4", "3 of 6"],
        ["All boundary values", "6", "4 of 4", "6 of 6"],
      ],
    },
  },
  conclusion: [
    "Equivalence classes make sure that every kind of input is tested. Boundary values find the off-by-one mistakes that the middle of a class never shows.",
    "Planting faults measures a suite better than counting its test cases.",
  ],
});
