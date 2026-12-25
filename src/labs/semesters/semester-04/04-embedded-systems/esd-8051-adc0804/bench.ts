import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_8051 } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <reg51.h>
sbit ADC_RD   = P3^7;     // ADC0804 read (active low)
sbit ADC_WR   = P3^6;     // ADC0804 write / start (active low)
sbit ADC_INTR = P3^2;     // ADC0804 done (goes low)
void delay(unsigned int ms) {
  unsigned int i, j;
  for (i = 0; i < ms; i++)
    for (j = 0; j < 120; j++);
}
void main(void) {
  unsigned char value;
  while (1) {
    ADC_WR = 0; ADC_WR = 1;          // start a conversion
    while (ADC_INTR == 1);       // wait until done
    P1 = 0xFF;               // make P1 an input
    ADC_RD = 0; value = P1; ADC_RD = 1;   // read the 8-bit result
    P2 = value;                     // a copy to look at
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
    {},
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 0.5 },
  ],
};
