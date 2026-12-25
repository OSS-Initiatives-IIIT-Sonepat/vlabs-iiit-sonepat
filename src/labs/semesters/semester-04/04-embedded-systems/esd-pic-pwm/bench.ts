import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_PIC } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const program = (duty: number) => `#include <xc.h>
void main(void) {
  OSCCON = 0x70;            // 8 MHz
  TRISCbits.TRISC2 = 0;     // CCP1 pin is an output
  PR2 = 255;                // PWM period
  T2CON = 0b00000100;       // Timer2 on, prescale 1:1
  CCP1CON = 0b00001100;     // CCP1 in PWM mode
  CCPR1L = ${duty};               // duty: 0 to 255
  while (1);
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_PIC,
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    { set: { u1: { program: program(0) } }, read: true, run: 0.1 },
    { set: { u1: { program: program(64) } }, read: true, run: 0.1 },
    { set: { u1: { program: program(128) } }, read: true, run: 0.1 },
  ],
};
