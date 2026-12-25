import { modelLab } from "@/labs/model/model-lab";
import { box, h2, on, wire, words } from "@/labs/model/mpu";

const KEYS = "0123456789ABCDEF";
const FOUR = [0, 1, 2, 3];

/** What port B reads: a pressed key pulls its column LOW if its row is LOW. */
export const columnsAt = (key: number | null, row: number) =>
  key !== null && key >> 2 === row ? 0x0f & ~(1 << (key & 3)) : 0x0f;

export const keypad8255Lab = modelLab({
  id: "8255-keypad",
  title: "Scanning a 4 × 4 Keypad",
  description:
    "Press a key, pull the rows LOW one after another, and find the key from the row and the column.",
  tags: ["8255", "keypad", "matrix keyboard", "scanning", "debounce"],
  aim: "To connect sixteen keys with only eight lines of the 8255, and to find the pressed key by scanning the rows.",
  theory: [
    "Sixteen keys on sixteen input lines would use up two whole ports. In a **matrix** the keys sit at the crossings of 4 rows and 4 columns, so $4 + 4 = 8$ lines are enough.",
    "**The rows are outputs.** Port A drives them through PA0 to PA3. **The columns are inputs.** Port B reads them at PB0 to PB3. A pull-up resistor holds each column at 1 as long as nothing happens.",
    "With port A as output and port B as input, the control word is 82H.",
    "**Scanning.** The program makes *one* row LOW and leaves the others HIGH:",
    "$$\\begin{array}{c|c} \\text{row} & \\text{byte for port A} \\\\ \\hline 0 & 0EH \\\\ 1 & 0DH \\\\ 2 & 0BH \\\\ 3 & 07H \\end{array}$$",
    "A pressed key connects its row to its column. If the row is LOW, the column goes LOW too. In all other rows the key has no effect.",
    "**The key number** follows from the place of the two zeros:",
    "$$\\boxed{\\text{key} = 4 \\times \\text{row} + \\text{column}}$$",
    "Row 2 and column 1 give key $4 \\times 2 + 1 = 9$.",
    "**Bouncing.** A mechanical contact opens and closes several times within a few milliseconds. The program waits about 20 ms and reads again. It accepts the key only if it is still pressed.",
    "The outputs of the rows should have series diodes. Otherwise two keys pressed in one column would connect a HIGH output with a LOW one.",
  ],
  tools: [
    ["8255", "Port A output, port B input, control word 82H"],
    ["Keypad", "4 rows, 4 columns, keys 0 to F"],
    ["Pull-up resistors", "4 × 10 kΩ to +5 V"],
  ],
  controls: [
    {
      kind: "choice",
      id: "key",
      label: "Pressed key",
      options: [["none", "none"], ...[...KEYS].map((k) => [k, k] as const)],
      value: "none",
    },
    {
      kind: "range",
      id: "row",
      label: "Row that is LOW",
      min: 0,
      max: 3,
      step: 1,
      value: 0,
    },
  ],
  compute: (v) => {
    const key = v.key === "none" ? null : KEYS.indexOf(String(v.key));
    const row = Number(v.row);
    const pa = 0x0f & ~(1 << row);
    const pb = columnsAt(key, row);
    const found = pb !== 0x0f;
    const x = (c: number) => 270 + c * 90;
    const y = (r: number) => 70 + r * 58;
    const low = (c: number) => !((pb >> c) & 1);
    return {
      views: [
        {
          kind: "diagram",
          title: found
            ? `Row ${row} and column ${key! & 3} are LOW: key ${KEYS[key!]}`
            : `Row ${row} is LOW. No column answers`,
          width: 660,
          height: 350,
          nodes: [
            box("pa", 75, 157, 110, 240, `Port A\n(output)\n\n${h2(pa)}`),
            box(
              "pb",
              405,
              325,
              370,
              38,
              `Port B (input) = ${h2(pb)}`,
              on(found),
            ),
            words("r-t", 180, 25, 80, "rows"),
            words("c-t", 622, 150, 70, "columns, pulled up"),
            ...FOUR.flatMap((r) =>
              FOUR.map((c) => {
                const k = 4 * r + c;
                return {
                  id: `k${k}`,
                  x: x(c),
                  y: y(r),
                  w: 34,
                  h: 34,
                  shape: "circle" as const,
                  label: KEYS[k],
                  tone:
                    k === key
                      ? found
                        ? ("done" as const)
                        : ("amber" as const)
                      : undefined,
                };
              }),
            ),
          ],
          edges: [
            ...FOUR.map((r) =>
              wire(
                "pa",
                "pa",
                [
                  [130, y(r) - 23],
                  [580, y(r) - 23],
                ],
                {
                  head: "none",
                  tone: on(r === row),
                },
              ),
            ),
            ...FOUR.map((r) =>
              wire(
                "pa",
                "pa",
                [
                  [130, y(r) - 23],
                  [225, y(r) - 23],
                ],
                {
                  head: "none",
                  label: `PA${r} = ${r === row ? 0 : 1}`,
                  tone: on(r === row),
                },
              ),
            ),
            ...FOUR.map((c) =>
              wire(
                "pb",
                "pb",
                [
                  [x(c) + 30, 35],
                  [x(c) + 30, 306],
                ],
                {
                  tone: on(low(c)),
                },
              ),
            ),
            ...FOUR.map((c) =>
              wire(
                "pb",
                "pb",
                [
                  [x(c) + 30, 272],
                  [x(c) + 30, 306],
                ],
                {
                  head: "none",
                  label: `PB${c} = ${low(c) ? 0 : 1}`,
                  tone: on(low(c)),
                },
              ),
            ),
            // the two contacts of each key
            ...FOUR.flatMap((r) =>
              FOUR.flatMap((c) => {
                const id = `k${4 * r + c}`;
                const pressed = 4 * r + c === key;
                const tone = pressed
                  ? found
                    ? ("done" as const)
                    : ("amber" as const)
                  : undefined;
                return [
                  wire(
                    id,
                    "pa",
                    [
                      [x(c), y(r) - 17],
                      [x(c), y(r) - 23],
                    ],
                    {
                      head: "none",
                      tone,
                    },
                  ),
                  wire(
                    id,
                    "pb",
                    [
                      [x(c) + 17, y(r)],
                      [x(c) + 30, y(r)],
                    ],
                    {
                      head: "none",
                      tone,
                    },
                  ),
                ];
              }),
            ),
          ],
        },
      ],
      readings: [
        { id: "pa", label: "Byte to port A", value: h2(pa) },
        { id: "pb", label: "Port B (D3–D0)", value: h2(pb) },
        {
          id: "key",
          label: "Key found",
          value: found ? KEYS[key!] : "none",
        },
      ],
    };
  },
  steps: [
    {
      label: "No key pressed",
      body: "Row 0 is LOW, because port A has received 0EH. No key connects a row with a column, so the pull-ups hold all columns at 1. Port B reads 0FH.",
      expect: { pa: "0EH", pb: "0FH", key: "none" },
    },
    {
      label: "Press 9 while row 0 is LOW",
      body: "Key 9 is in row 2, and row 2 is HIGH now. The key is pressed, but port B still reads 0FH. The program must go on scanning.",
      set: { key: "9" },
      expect: { pb: "0FH", key: "none" },
    },
    {
      label: "Go on to row 1",
      body: "Port A receives 0DH. Still no column is LOW.",
      set: { row: 1 },
      expect: { pa: "0DH", key: "none" },
    },
    {
      label: "Row 2 gives the answer",
      body: "Port A receives 0BH. Now the LOW level goes through key 9 to column 1, and port B reads 0DH, or 1101:\n$$4 \\times 2 + 1 = 9$$",
      set: { row: 2 },
      expect: { pa: "0BH", pb: "0DH", key: "9" },
    },
    {
      label: "Another key in the same row",
      body: "Press B. The row is the same, but now column 3 is LOW, and port B reads 07H.",
      set: { key: "B" },
      expect: { pb: "07H", key: "B" },
    },
    {
      label: "The same column, another row",
      body: "Press 3 and make row 0 LOW. Port B reads 07H again. The column alone does not tell the key: the program must remember which row it has pulled LOW.",
      set: { key: "3", row: 0 },
      expect: { pb: "07H", key: "3" },
    },
  ],
  observations: {
    paragraphs: ["Key 9 is held down while the rows are scanned."],
    table: {
      headers: ["Row", "Port A", "Port B", "Key"],
      rows: FOUR.map((r) => [
        r,
        h2(0x0f & ~(1 << r)),
        h2(columnsAt(9, r)),
        r === 2 ? "9" : "none",
      ]),
    },
  },
  conclusion: [
    "A 4 × 4 matrix needs only eight lines for sixteen keys. The program pulls one row LOW at a time and reads the columns. The number of the key is four times the row plus the column.",
    "A delay of about 20 ms and a second reading remove the effect of contact bounce.",
  ],
});
