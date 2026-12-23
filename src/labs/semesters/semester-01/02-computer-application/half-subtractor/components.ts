import { type ComponentInstance } from "@/labs/types";
import {
  board,
  ic,
  ids,
  input,
  lamp,
  link,
} from "@/labs/semesters/semester-02/01-digital-electronics/_board";

// D = A ⊕ B, Bout = A'B. Inputs: A at column 2, B at column 4.
const supply = board();
const difference = [
  ...ic("xor1", "xor-gate", 8),
  ...ic("not1", "not-gate", 18),
  input("w_a_xor", 2, "a", { ic: "xor1", pin: "A" }, "red"),
  input("w_b_xor", 4, "a", { ic: "xor1", pin: "B" }, "blue"),
  input("w_a_not", 2, "b", { ic: "not1", pin: "A" }, "red"),
];
const borrow = [
  ...ic("and1", "and-gate", 28),
  input("w_b_and", 4, "b", { ic: "and1", pin: "B" }, "blue"),
];
const lamps = [
  ...lamp("diff", { ic: "xor1", pin: "Y" }, 38, "green", "w_diff_r", "w_gnd1"),
  ...lamp(
    "borrow",
    { ic: "and1", pin: "Y" },
    43,
    "red",
    "w_bor_r",
    "w_gnd2",
    "orange",
  ),
];
const inverted = [
  link("w_not_and", { ic: "not1", pin: "Y" }, { ic: "and1", pin: "A" }),
];

export const components: ComponentInstance[] = [
  ...supply,
  ...difference,
  ...borrow,
  ...lamps,
  ...inverted,
];

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  supply,
  [...supply, ...difference],
  [...supply, ...difference, ...borrow],
  [...supply, ...difference, ...borrow, ...lamps],
  components,
  components,
].map(ids);
