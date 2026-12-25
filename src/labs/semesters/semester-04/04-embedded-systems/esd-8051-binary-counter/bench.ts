import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_8051 } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <reg51.h>
#define STOP 15                 // stop value, 0 to 255
void delay(unsigned int ms) {
  unsigned int i, j;
  for (i = 0; i < ms; i++)
    for (j = 0; j < 120; j++);
}
void main(void) {
  unsigned char count = 0;
  while (1) {
    P1 = ~count;            // a 1 bit pulls its pin LOW and lights the LED
    delay(500);             // about half a second per count
    count++;
    if (count > STOP) count = 0;
  }
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_8051,
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 0.4 },
    { read: true, run: 2.9 },
  ],
};
