import { type ComponentInstance, type LedColor } from "@/labs/types";
import {
  board,
  ic,
  ids,
  input,
  lamp,
  tie,
} from "@/labs/semesters/semester-02/01-digital-electronics/_board";

// 74HC273 at columns 12–21. CLK enters at column 1, D0–D7 at columns 2–9.
// The LEDs of Q0–Q3 are in the top bank, those of Q4–Q7 in the bottom bank.
const REG = "reg8";
const BITS = [0, 1, 2, 3, 4, 5, 6, 7];
const COLORS: LedColor[] = ["red", "yellow", "green", "blue"];

const supply = board({ gndLink: true });
const register = ic(REG, "register-8bit", 12);
const control = [
  tie("w_mr_high", { ic: REG, pin: "mr_bar" }, "vcc", 21),
  input("w_clk_reg8", 1, "a", { ic: REG, pin: "clk" }, "orange"),
];
const data = BITS.map((n) =>
  input(
    `w_d${n}_reg8`,
    2 + n,
    "a",
    { ic: REG, pin: `d${n}` },
    n % 2 ? "blue" : "red",
  ),
);
const lamps = BITS.flatMap((n) =>
  lamp(
    `q${n}`,
    { ic: REG, pin: `q${n}` },
    27 + 6 * (n % 4),
    COLORS[n % 4],
    `w_q${n}_r`,
    `w_led${n}_gnd`,
    "green",
    n < 4 ? "top" : "bot",
  ),
);
const joined = new Set(BITS.map((n) => `w_q${n}_r`));

export const components: ComponentInstance[] = [
  ...supply,
  ...register,
  ...control,
  ...data,
  ...lamps,
];

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  supply,
  [...supply, ...register],
  [...supply, ...register, ...control],
  [...supply, ...register, ...control, ...data],
  components.filter((c) => !joined.has(c.id)),
  components,
  components,
].map(ids);
