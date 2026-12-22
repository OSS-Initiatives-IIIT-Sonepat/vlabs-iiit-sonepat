import { type ComponentInstance } from "@/labs/types";
import {
  board,
  ic,
  ids,
  input,
  lamp,
  link,
} from "@/labs/semesters/semester-02/01-digital-electronics/_board";

// P = (B3 ⊕ B2) ⊕ (B1 ⊕ B0). Inputs B3…B0 at columns 2, 3, 4 and 5.
const supply = board();
const pair32 = ic("xor1", "xor-gate", 8);
const pair10 = ic("xor2", "xor-gate", 18);
const final = ic("xor3", "xor-gate", 28);
const inputs = [
  input("w_b3_xor1", 2, "a", { ic: "xor1", pin: "A" }, "red"),
  input("w_b2_xor1", 3, "a", { ic: "xor1", pin: "B" }, "blue"),
  input("w_b1_xor2", 4, "a", { ic: "xor2", pin: "A" }, "red"),
  input("w_b0_xor2", 5, "a", { ic: "xor2", pin: "B" }, "blue"),
];
const cascade = [
  link("w_xor1_xor3", { ic: "xor1", pin: "Y" }, { ic: "xor3", pin: "A" }),
  link("w_xor2_xor3", { ic: "xor2", pin: "Y" }, { ic: "xor3", pin: "B" }),
];
const output = lamp(
  "p",
  { ic: "xor3", pin: "Y" },
  38,
  "green",
  "w_p_r",
  "w_gnd",
);

export const components: ComponentInstance[] = [
  ...supply,
  ...pair32,
  ...pair10,
  ...final,
  ...inputs,
  ...cascade,
  ...output,
];

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  supply,
  [...supply, ...pair32],
  [...supply, ...pair32, ...pair10],
  [...supply, ...pair32, ...pair10, ...final],
  [...supply, ...pair32, ...pair10, ...final, ...inputs],
  [...supply, ...pair32, ...pair10, ...final, ...inputs, ...cascade],
  components,
  components,
  components,
].map(ids);
