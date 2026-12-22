import { type ComponentInstance } from "@/labs/types";
import {
  board,
  ic,
  ids,
  input,
  lamp,
  link,
} from "@/labs/semesters/semester-02/01-digital-electronics/_board";

// Y0 = I·S', Y1 = I·S. Inputs: S at column 2, I at column 4.
const supply = board();
const invert = [
  ...ic("not1", "not-hex", 8),
  input("w_s_not", 2, "a", { ic: "not1", pin: "1A" }, "orange"),
];
const outputs = [
  ...ic("and1", "and-quad", 18),
  ...lamp("y0", { ic: "and1", pin: "1Y" }, 28, "green", "w_y0_r", "w_gnd1"),
  ...lamp(
    "y1",
    { ic: "and1", pin: "2Y" },
    33,
    "yellow",
    "w_y1_r",
    "w_gnd2",
    "yellow",
  ),
];
const inputs = [
  input("w_i_and1", 4, "a", { ic: "and1", pin: "1A" }, "red"),
  link(
    "w_ns_and1",
    { ic: "not1", pin: "1Y" },
    { ic: "and1", pin: "1B" },
    "white",
  ),
  input("w_i_and2", 4, "b", { ic: "and1", pin: "2A" }, "red"),
  input("w_s_and2", 2, "b", { ic: "and1", pin: "2B" }, "orange"),
];

export const components: ComponentInstance[] = [
  ...supply,
  ...invert,
  ...outputs,
  ...inputs,
];

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  supply,
  [...supply, ...invert],
  [...supply, ...invert, ...outputs],
  components,
  components,
].map(ids);
