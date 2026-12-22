import { type ComponentInstance } from "@/labs/types";
import {
  board,
  ic,
  ids,
  input,
  lamp,
  link,
} from "@/labs/semesters/semester-02/01-digital-electronics/_board";

// EQ = A ⊙ B, GT = A·B', LT = A'·B. Inputs: A at column 2, B at column 4.
const supply = board();
const chips = [
  ...ic("xnor1", "xnor-gate", 8),
  ...ic("not1", "not-hex", 18),
  ...ic("and1", "and-quad", 28),
];
const inputs = [
  input("w_a_xnor", 2, "a", { ic: "xnor1", pin: "A" }, "red"),
  input("w_a_and1", 2, "b", { ic: "and1", pin: "1A" }, "red"),
  input("w_a_not2", 2, "c", { ic: "not1", pin: "2A" }, "red"),
  input("w_b_xnor", 4, "a", { ic: "xnor1", pin: "B" }, "blue"),
  input("w_b_not1", 4, "b", { ic: "not1", pin: "1A" }, "blue"),
  input("w_b_and2", 4, "c", { ic: "and1", pin: "2B" }, "blue"),
];
const inverted = [
  link(
    "w_notb_and1",
    { ic: "not1", pin: "1Y" },
    { ic: "and1", pin: "1B" },
    "orange",
  ),
  link(
    "w_nota_and2",
    { ic: "not1", pin: "2Y" },
    { ic: "and1", pin: "2A" },
    "purple",
  ),
];
const lamps = [
  ...lamp(
    "eq",
    { ic: "xnor1", pin: "Y" },
    38,
    "yellow",
    "w_xnor_req",
    "w_eq_gnd",
    "yellow",
  ),
  ...lamp(
    "gt",
    { ic: "and1", pin: "1Y" },
    43,
    "red",
    "w_and1_rgt",
    "w_gt_gnd",
    "orange",
  ),
  ...lamp(
    "lt",
    { ic: "and1", pin: "2Y" },
    48,
    "green",
    "w_and2_rlt",
    "w_lt_gnd",
  ),
];

export const components: ComponentInstance[] = [
  ...supply,
  ...chips,
  ...inputs,
  ...inverted,
  ...lamps,
];

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  supply,
  [...supply, ...chips],
  [...supply, ...chips, ...inputs],
  [...supply, ...chips, ...inputs, ...inverted],
  components,
  components,
  components,
  components,
  components,
].map(ids);
