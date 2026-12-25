import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_PIC } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const PROGRAM = `#include <xc.h>
void main(void) {
  ADCON1 = 0x0F;              // all pins digital
  TRISBbits.TRISB0 = 1;       // RB0 input: the button
  TRISDbits.TRISD0 = 0;       // RD0 output: the LED
  while (1) {
    LATDbits.LATD0 = PORTBbits.RB0;   // LED follows the button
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
    {
      set: { u1: { program: PROGRAM } },
      hand: { btn1: { pressed: true } },
      read: true,
      run: 0.1,
    },
    { read: true, run: 0.1 },
  ],
};
