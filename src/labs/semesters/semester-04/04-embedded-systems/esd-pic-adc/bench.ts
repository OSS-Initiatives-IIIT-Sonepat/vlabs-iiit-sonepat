import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_PIC } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <xc.h>
void main(void) {
  ADCON1 = 0x0E;            // AN0 analog, the rest digital
  TRISAbits.TRISA0 = 1;     // RA0 input
  TRISDbits.TRISD0 = 0;     // RD0 output
  ADCON2 = 0b10101010;      // right-justified result, Tad = Fosc/32
  ADCON0 = 0x01;            // channel AN0, ADC on
  while (1) {
    ADCON0bits.GO = 1;      // start a conversion
    while (ADCON0bits.GO);  // wait until done
    unsigned int v = ((unsigned int)ADRESH << 8) | ADRESL;   // 0 to 1023
    LATDbits.LATD0 = (v > 512);
  }
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_PIC,
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    {},
    { set: { u1: { program: PROGRAM } }, read: true, run: 0.1 },
    { set: { r_bot: { resistance: 20000 } }, read: true, run: 0.1 },
  ],
};
