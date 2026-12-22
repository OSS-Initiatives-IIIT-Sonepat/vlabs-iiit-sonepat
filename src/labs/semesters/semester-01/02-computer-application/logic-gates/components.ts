import { type ComponentInstance, type LedColor } from "@/labs/types";
import {
  B,
  board,
  ic,
  ids,
  input,
  lamp,
  link,
} from "@/labs/semesters/semester-02/01-digital-electronics/_board";

// Each gate sits next to its own LED. A and B enter at columns 1 and 2 and are
// handed on from one IC to the next, so no input column runs out of holes.
// XNOR is the XOR output through a second gate of the 74HC04.
type Gate = {
  name: string;
  type: ComponentInstance["type"];
  col: number;
  led: LedColor;
};
const GATES: Gate[] = [
  { name: "and", type: "and-gate", col: 4, led: "red" },
  { name: "xor", type: "xor-gate", col: 17, led: "green" },
  { name: "not", type: "not-hex", col: 30, led: "yellow" },
  { name: "or", type: "or-gate", col: 48, led: "green" },
  { name: "nand", type: "nand-gate", col: 61, led: "blue" },
  { name: "nor", type: "nor-gate", col: 74, led: "white" },
];

const chip = (g: Gate) => ic(`${g.name}1`, g.type, g.col);
const inputs = (g: Gate) =>
  (["A", "B"] as const).flatMap((pin, i) => {
    if (g.name === "not" && pin === "B") return [];
    const id = `w_${pin.toLowerCase()}_${g.name}`;
    const color = pin === "A" ? "red" : "blue";
    const to = { ic: `${g.name}1`, pin };
    // the NOT gate does not carry B, so the IC after it takes B from the XOR
    const at = GATES.indexOf(g);
    const from = GATES[pin === "B" && g.name === "or" ? at - 2 : at - 1];
    return from
      ? link(id, { ic: `${from.name}1`, pin }, to, color)
      : input(id, i + 1, "a", to, color);
  });
const output = (g: Gate) =>
  lamp(
    g.name,
    { ic: `${g.name}1`, pin: "Y" },
    g.col + 7,
    g.led,
    `w_${g.name}_out`,
    `w_${g.name}_gnd`,
  );

const supply = board({ wide: true });
const [and, ...others] = GATES;
const cascade = [
  link(
    "w_xor_not",
    { ic: "xor1", pin: "1Y" },
    { ic: "not1", pin: "2A" },
    "white",
  ),
  ...lamp(
    "xnor",
    { ic: "not1", pin: "2Y" },
    42,
    "red",
    "w_xnor_out",
    "w_xnor_gnd",
    "yellow",
  ),
];
const whole = (g: Gate) => [...chip(g), ...inputs(g), ...output(g)];

export const components: ComponentInstance[] = [
  ...supply,
  ...GATES.flatMap(whole),
  ...cascade,
];
export const BOARD_ID = B;

const first = [...supply, ...whole(and)];

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  supply,
  [...supply, ...chip(and)],
  first,
  first,
  [...first, ...others.slice(0, 2).flatMap(whole), ...cascade],
  components,
].map(ids);
