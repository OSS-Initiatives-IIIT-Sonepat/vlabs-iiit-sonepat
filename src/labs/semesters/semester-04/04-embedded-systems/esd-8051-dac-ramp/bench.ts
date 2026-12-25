import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_8051 } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <reg51.h>
void delay(unsigned int ms) {
  unsigned int i, j;
  for (i = 0; i < ms; i++)
    for (j = 0; j < 120; j++);
}
void main(void) {
  unsigned char level = 0;
  while (1) {
    P1 = level & 0x0F;          // 4-bit code to the ladder
    delay(100);                // hold each step
    level = (level + 1) & 0x0F;  // 0 to 15, then wrap
  }
}
`;

export const bench: BenchConfig = {
  symbols: {
    ...SYMBOLS_8051,
    r2_0: "r_b3",
    r2_1: "r_b2",
    r2_2: "r_b1",
    r2_3: "r_b0",
    r_0: "r_l2",
    r_1: "r_l1",
    r_2: "r_l0",
    r2_end: "r_t",
  },
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    {},
    { read: true },
    { set: { u1: { program: PROGRAM } }, read: true, run: 1 },
  ],
};
