/**
 * Catalog entries for the 74xx parts built on src/sim/chips/logic-kit.ts.
 * `pins` is the datasheet pinout, pin 1 first. Active-low pins keep their
 * plain name; the doc says so.
 */

import type { CatalogEntry, ParamDef } from './catalog'

function dip(type: string, label: string, pins: string, doc: string, params?: ParamDef[]): CatalogEntry {
  const names = pins.split(' ')
  return {
    type,
    label,
    category: 'ic',
    placement: 'dip',
    pins: names,
    params,
    sim: { kind: 'chip', model: type },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto',
    doc: `${doc} DIP-${names.length}, power on VCC and GND.`,
  }
}

const PARTS: CatalogEntry[] = [
  // gates and buffers
  dip('sn7402', '7402 quad NOR', '1Y 1A 1B 2Y 2A 2B GND 3A 3B 3Y 4A 4B 4Y VCC',
    'Four 2-input NOR gates. The output is pin 1 of each group, unlike the 7400.'),
  dip('sn74266', '74266 quad XNOR', '1A 1B 1Y 2Y 2A 2B GND 3A 3B 3Y 4Y 4A 4B VCC',
    'Four 2-input XNOR gates with push-pull outputs (74HC7266).'),
  dip('sn7410', '7410 triple NAND', '1A 1B 2A 2B 2C 2Y GND 3Y 3A 3B 3C 1Y 1C VCC',
    'Three 3-input NAND gates.'),
  dip('sn7411', '7411 triple AND', '1A 1B 2A 2B 2C 2Y GND 3Y 3A 3B 3C 1Y 1C VCC',
    'Three 3-input AND gates.'),
  dip('sn7420', '7420 dual NAND', '1A 1B NC1 1C 1D 1Y GND 2Y 2A 2B NC2 2C 2D VCC',
    'Two 4-input NAND gates.'),
  dip('sn7434', '7434 hex buffer', '1A 1Y 2A 2Y 3A 3Y GND 4Y 4A 5Y 5A 6Y 6A VCC',
    'Six non-inverting buffers.'),
  dip('sn74125', '74125 quad tri-state buffer', '1OE 1A 1Y 2OE 2A 2Y GND 3Y 3A 3OE 4Y 4A 4OE VCC',
    'Four buffers with tri-state outputs. OE is active-low; high leaves Y floating.'),

  // arithmetic
  dip('sn74283', '74283 4-bit adder', 'S2 B2 A2 S1 A1 B1 C0 GND C4 S4 B4 A4 S3 A3 B3 VCC',
    'Adds A4..A1 + B4..B1 + C0 into C4 S4..S1. Bit 1 is the least significant. Tie C0 low when unused; chain C4 to the next C0.'),
  dip('sn7485', '7485 4-bit comparator', 'B3 ILT IEQ IGT OGT OEQ OLT GND B0 A0 B1 A1 A2 B2 A3 VCC',
    'Compares A3..A0 with B3..B0: OGT, OEQ, OLT. A single chip needs IEQ high, IGT and ILT low.'),

  // selectors
  dip('sn74153', '74153 dual 4:1 mux', '1G B 1C3 1C2 1C1 1C0 1Y GND 2Y 2C0 2C1 2C2 2C3 A 2G VCC',
    'Two 4-to-1 multiplexers sharing selects B A (A is the low bit). Enables 1G and 2G are active-low.'),
  dip('sn74151', '74151 8:1 mux', 'D3 D2 D1 D0 Y W G GND C B A D7 D6 D5 D4 VCC',
    '8-to-1 multiplexer, selects C B A (A is the low bit). W is the inverse of Y. Enable G is active-low.'),
  dip('sn74157', '74157 quad 2:1 mux', 'S 1A 1B 1Y 2A 2B 2Y GND 3Y 3B 3A 4Y 4B 4A G VCC',
    'Four 2-to-1 multiplexers. S low passes A, high passes B. Enable G is active-low.'),
  dip('sn74138', '74138 3:8 decoder', 'A B C G2A G2B G1 Y7 GND Y6 Y5 Y4 Y3 Y2 Y1 Y0 VCC',
    '3-to-8 decoder, also a 1-to-8 demultiplexer. The selected Y goes LOW. Enabled when G1 is high and G2A, G2B are low.'),
  dip('sn74139', '74139 dual 2:4 decoder', '1G 1A 1B 1Y0 1Y1 1Y2 1Y3 GND 2Y3 2Y2 2Y1 2Y0 2B 2A 2G VCC',
    'Two 2-to-4 decoders, also 1-to-4 demultiplexers. The selected Y goes LOW. Enable G is active-low.'),
  dip('sn74148', '74148 priority encoder', 'I4 I5 I6 I7 EI A2 A1 GND A0 I0 I1 I2 I3 GS EO VCC',
    '8-to-3 priority encoder. Everything is active-low: the highest LOW input appears inverted on A2..A0, GS goes low when any input is. Tie EI low and unused inputs high.'),

  // latches and flip-flops
  dip('sn74279', '74279 quad SR latch', '1R 1S1 1S2 1Q 2R 2S 2Q GND 3Q 3R 3S1 3S2 4Q 4R 4S VCC',
    'Four S-R latches with active-low inputs. Latches 1 and 3 have two set pins. Tie unused inputs high.'),
  dip('sn7475', '7475 quad D latch', '1QN 1D 2D 34EN VCC 3D 4D 4QN 4Q 3Q 3QN GND 12EN 2QN 2Q 1Q',
    'Four transparent D latches. Q follows D while the enable is high and holds when it goes low. Power pins are 5 and 12, not the corners.'),
  dip('sn7476', '7476 dual JK flip-flop', '1CLK 1PRE 1CLR 1J VCC 2CLK 2PRE 2CLR 2J 2QN 2Q 2K GND 1QN 1Q 1K',
    'Two J-K flip-flops, falling-edge clock. PRE and CLR are active-low; tie them high when unused. J=K=1 toggles. Power pins are 5 and 13, not the corners.'),
  dip('sn74175', '74175 quad D flip-flop', 'CLR 1Q 1QN 1D 2D 2QN 2Q GND CLK 3Q 3QN 3D 4D 4QN 4Q VCC',
    'Four D flip-flops on one rising clock, with complements. CLR is active-low.'),
  dip('sn74273', '74273 8-bit register', 'CLR 1Q 1D 2D 2Q 3Q 3D 4D 4Q GND CLK 5Q 5D 6D 6Q 7Q 7D 8D 8Q VCC',
    'Eight D flip-flops on one rising clock. CLR is active-low.'),

  // counters
  dip('sn74161', '74161 4-bit counter', 'CLR CLK A B C D ENP GND LOAD ENT QD QC QB QA RCO VCC',
    'Synchronous binary counter, rising clock, QA is the low bit. CLR clears at once and LOAD loads D C B A on the clock; both are active-low. Counts when ENP and ENT are high. RCO is high at 15.'),
  dip('sn74163', '74163 4-bit counter (sync clear)', 'CLR CLK A B C D ENP GND LOAD ENT QD QC QB QA RCO VCC',
    'Like the 74161, but CLR takes effect on the next rising clock.'),
  dip('sn7490', '7490 decade counter', 'CKB R01 R02 NC1 VCC R91 R92 QC QB GND QD QA NC2 CKA',
    'Ripple decade counter, falling clock. Join QA to CKB and clock CKA for BCD 0–9. R01 and R02 both high reset to 0, R91 and R92 both high set 9; tie them low to count. Power pins are 5 and 10.'),
  dip('sn7493', '7493 4-bit ripple counter', 'CKB R01 R02 NC1 VCC NC2 NC3 QC QB GND QD QA NC4 CKA',
    'Binary ripple counter, falling clock. Join QA to CKB and clock CKA for 0–15. R01 and R02 both high reset it; tie them low to count. Power pins are 5 and 10.'),

  // shift registers
  dip('sn74164', '74164 8-bit shift register', 'A B QA QB QC QD GND CLK CLR QE QF QG QH VCC',
    'Serial in, parallel out. A AND B shifts into QA on the rising clock. CLR is active-low.'),
  dip('sn74194', '74194 universal shift register', 'CLR SR A B C D SL GND S0 S1 CLK QD QC QB QA VCC',
    '4-bit, rising clock. S1 S0: 00 hold, 01 shift right (SR into QA), 10 shift left (SL into QD), 11 load A–D. CLR is active-low.'),
  dip('sn74595', '74595 shift register with latch', 'QB QC QD QE QF QG QH GND QHS SRCLR SRCLK RCLK OE SER QA VCC',
    'SER shifts in on rising SRCLK; rising RCLK copies the shift register to QA–QH. QHS feeds the next chip. SRCLR and OE are active-low: tie SRCLR high and OE low.'),

  // memory
  dip('sn74219', '74219 16×4 RAM', 'A0 CS WE D1 O1 D2 O2 GND O3 D3 O4 D4 A3 A2 A1 VCC',
    '64-bit RAM, 16 words of 4 bits. CS and WE are active-low: hold CS low, pulse WE low to write D4..D1 at A3..A0. Outputs float while writing. Contents are lost with power.'),
  dip('sn74288', '74288 32×8 PROM', 'O1 O2 O3 O4 O5 O6 O7 GND O8 A0 A1 A2 A3 A4 CE VCC',
    'Read-only memory, 32 bytes. Set `data` to hex bytes separated by spaces, address 0 first. O1 is the low bit. CE is active-low.',
    [{ key: 'data', label: 'Contents (hex bytes)', kind: 'text', default: '00 01 02 04 08 10 20 40 80' }]),
]

export const LOGIC_PARTS: Record<string, CatalogEntry> = Object.fromEntries(PARTS.map((p) => [p.type, p]))
