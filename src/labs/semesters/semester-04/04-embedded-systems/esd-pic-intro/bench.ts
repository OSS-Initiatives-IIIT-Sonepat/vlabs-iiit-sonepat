import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_PIC } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <xc.h>
#pragma config FOSC = INTOSCIO_EC   // internal oscillator, RA6 is I/O
#pragma config WDT = OFF, LVP = OFF, MCLRE = ON
#define _XTAL_FREQ 8000000UL
void main(void) {
  OSCCON = 0x70;          // 8 MHz
  TRISDbits.TRISD0 = 0;   // RD0 is an output
  while (1) {
    LATDbits.LATD0 = 1; __delay_ms(500);   // LED on
    LATDbits.LATD0 = 0; __delay_ms(500);   // LED off
  }
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_PIC,
  steps: [
    { set: { psu: { voltage: 5 } } },
    { point: ["u1:MCLR"] },
    { point: ["u1:RA0", "u1:RB0", "u1:RC2", "u1:RD0"] },
    { point: ["u1:VDD", "u1:VSS", "u1:VDD2", "u1:VSS2"] },
    { point: ["u1:OSC1", "u1:OSC2"] },
    { point: ["u1:MCLR"] },
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 0.2 },
    { read: true, run: 0.7 },
  ],
};
