import { type ComponentInstance } from "@/labs/types";
import {
  board,
  ic,
  ids,
  input,
  lamp,
  link,
} from "@/labs/semesters/semester-02/01-digital-electronics/_board";

// Y = A·S' + B·S. Inputs: S at column 2, A at column 4, B at column 6.
const supply = board();
const invert = [
  ...ic("not1", "not-hex", 8),
  input("w_s_not", 2, "a", { ic: "not1", pin: "1A" }, "orange"),
];
const products = [
  ...ic("and1", "and-quad", 18),
  input("w_a_and1", 4, "a", { ic: "and1", pin: "1A" }, "red"),
  link("w_nots_and1", { ic: "not1", pin: "1Y" }, { ic: "and1", pin: "1B" }),
  input("w_b_and2", 6, "a", { ic: "and1", pin: "2A" }, "blue"),
  input("w_s_and2", 2, "b", { ic: "and1", pin: "2B" }, "orange"),
];
const sum = [
  ...ic("or1", "or-quad", 28),
  link(
    "w_and1_or",
    { ic: "and1", pin: "1Y" },
    { ic: "or1", pin: "1A" },
    "white",
  ),
  link(
    "w_and2_or",
    { ic: "and1", pin: "2Y" },
    { ic: "or1", pin: "1B" },
    "white",
  ),
  ...lamp("out", { ic: "or1", pin: "1Y" }, 38, "green", "w_out_r", "w_gnd"),
];

export const components: ComponentInstance[] = [
  ...supply,
  ...invert,
  ...products,
  ...sum,
];

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  supply,
  [...supply, ...invert],
  [...supply, ...invert, ...products],
  components,
  components,
  components,
].map(ids);
