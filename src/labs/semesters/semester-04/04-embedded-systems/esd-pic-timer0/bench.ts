import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_PIC } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <xc.h>
void __interrupt() isr(void) {
  if (INTCONbits.TMR0IF) {
    INTCONbits.TMR0IF = 0;   // clear the overflow flag
    TMR0 = 49911;            // reload for 0.5 s
    LATDbits.LATD0 ^= 1;     // toggle the LED
  }
}
void main(void) {
  OSCCON = 0x70;             // 8 MHz
  TRISDbits.TRISD0 = 0;      // RD0 output
  T0CON = 0x85;              // Timer0 on, 16-bit, prescale 1:64
  INTCONbits.TMR0IE = 1;     // enable the Timer0 interrupt
  INTCONbits.GIE = 1;        // global interrupts on
  while (1) { }              // the CPU does nothing here
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_PIC,
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 2.3 },
    { read: true, run: 2.8 },
  ],
};
