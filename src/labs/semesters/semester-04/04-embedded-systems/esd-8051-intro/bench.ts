import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_8051 } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <reg51.h>
sbit LED = P1^0;
void delay(unsigned int ms) {
  unsigned int i, j;
  for (i = 0; i < ms; i++)
    for (j = 0; j < 120; j++);   // about 1 ms at 11.0592 MHz
}
void main(void) {
  while (1) {
    LED = 0; delay(500);   // pin LOW: LED on
    LED = 1; delay(500);   // pin HIGH: LED off
  }
}
`;

export const bench: BenchConfig = {
  symbols: { ...SYMBOLS_8051, r0: "r1", led0: "led1" },
  steps: [
    { set: { psu: { voltage: 5 } } },
    { point: ["u1:P1.0"] },
    { point: ["u1:P1.0", "u1:P3.0", "u1:P2.0", "u1:P0.0"] },
    { point: ["u1:VCC", "u1:EA", "u1:GND"] },
    { point: ["u1:XTAL1", "u1:XTAL2"] },
    { point: ["u1:RST"] },
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 0.4 },
    { read: true, run: 0.9 },
  ],
};
