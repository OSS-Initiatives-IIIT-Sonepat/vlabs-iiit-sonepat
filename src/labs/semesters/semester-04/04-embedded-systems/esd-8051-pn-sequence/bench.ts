import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_8051 } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <reg51.h>
void delay(unsigned int ms) {
  unsigned int i, j;
  for (i = 0; i < ms; i++)
    for (j = 0; j < 120; j++);
}
void main(void) {
  unsigned char lfsr = 0x01;    // seed: never 0
  unsigned char fb;
  while (1) {
    P1 = ~lfsr;                 // LOW pin = LED on (low nibble shown)
    fb = ((lfsr >> 7) ^ (lfsr >> 5) ^ (lfsr >> 4) ^ (lfsr >> 3)) & 1;
    lfsr = (lfsr << 1) | fb;    // shift and insert the feedback bit
    delay(200);
  }
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_8051,
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 0.2 },
    { read: true, run: 1.6 },
  ],
};
