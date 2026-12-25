import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_8051 } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <reg51.h>
sbit DIR = P3^2;          // button to GND: pressed = 0
void delay(unsigned int ms) {
  unsigned int i, j;
  for (i = 0; i < ms; i++)
    for (j = 0; j < 120; j++);
}
void main(void) {
  unsigned char count = 0;
  DIR = 1;                // enable the internal pull-up
  while (1) {
    P1 = ~count;          // LOW pin = LED on
    delay(300);
    if (DIR) count++;      // released: count up
    else     count--;      // pressed: count down
    count &= 0x0F;
  }
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_8051,
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 1.2 },
    { hand: { btn1: { pressed: true } }, read: true, run: 1 },
  ],
};
