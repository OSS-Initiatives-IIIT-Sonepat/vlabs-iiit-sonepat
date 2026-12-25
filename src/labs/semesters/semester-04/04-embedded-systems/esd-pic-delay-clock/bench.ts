import { type BenchConfig } from "@/labs/bench/types";
import { SYMBOLS_PIC } from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";

const program = (osccon: string) => `#include <xc.h>
#define _XTAL_FREQ 8000000UL
void main(void) {
  OSCCON = ${osccon}
  TRISDbits.TRISD0 = 0;     // RD0 is an output
  while (1) {
    LATDbits.LATD0 = 1; __delay_ms(500);
    LATDbits.LATD0 = 0; __delay_ms(500);
  }
}
`;

export const bench: BenchConfig = {
  symbols: SYMBOLS_PIC,
  steps: [
    {},
    { set: { psu: { voltage: 5 } } },
    {},
    {
      set: {
        u1: {
          program: program(
            "0x70;            // 8 MHz internal clock (IRCF = 111)",
          ),
        },
      },
      read: true,
      run: 0.7,
    },
    {
      set: {
        u1: {
          program: program(
            "0x60;            // 4 MHz internal clock (IRCF = 110)",
          ),
        },
      },
      read: true,
      run: 0.7,
    },
  ],
};
