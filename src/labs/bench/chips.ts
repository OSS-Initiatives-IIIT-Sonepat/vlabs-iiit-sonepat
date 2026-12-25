// The simulator's chip for each logic IC a lab may use, and which of its pins
// each pin name of the labs means. Names already on the chip need no entry.

import { getEntry } from "@/simulator/model/catalog";

type Chip = {
  type: string;
  pins?: Record<string, string>;
  /** Inputs of the real chip that the labs do not mention and that must be high. */
  high?: string[];
};

/** Gate 1 of a package, for the labs that name its pins just A, B and Y. */
const FIRST_GATE = { A: "1A", B: "1B", Y: "1Y" };

const numbered = (from: string, to: (n: number) => string, first = 0, n = 8) =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [`${from}${first + i}`, to(first + i)]),
  );

export const CHIPS: Record<string, Chip> = {
  "not-gate": { type: "sn7404", pins: FIRST_GATE },
  "not-hex": { type: "sn7404", pins: FIRST_GATE },
  "and-gate": { type: "sn7408", pins: FIRST_GATE },
  "and-quad": { type: "sn7408", pins: FIRST_GATE },
  "or-gate": { type: "sn7432", pins: FIRST_GATE },
  "or-quad": { type: "sn7432", pins: FIRST_GATE },
  "nand-gate": { type: "sn7400", pins: FIRST_GATE },
  "nand-quad": { type: "sn7400", pins: FIRST_GATE },
  "nor-gate": { type: "sn7402", pins: FIRST_GATE },
  "xor-gate": { type: "sn7486", pins: FIRST_GATE },
  "xor-quad": { type: "sn7486", pins: FIRST_GATE },
  "xnor-gate": { type: "sn74266", pins: FIRST_GATE },
  "buffer-gate": { type: "sn74125", pins: { A: "1A", B: "1OE", Y: "1Y" } },
  "adder-4bit": { type: "sn74283" },
  "mux-4to1": {
    type: "sn74153",
    pins: {
      S0: "A",
      S1: "B",
      EN1_BAR: "1G",
      EN2_BAR: "2G",
      Y1: "1Y",
      Y2: "2Y",
      ...Object.fromEntries(
        [0, 1, 2, 3].flatMap((n) => [
          [`I${n}_1`, `1C${n}`],
          [`I${n}_2`, `2C${n}`],
        ]),
      ),
    },
  },
  "demux-1to4": {
    type: "sn74139",
    pins: {
      EN_BAR: "1G",
      A: "1A",
      B: "1B",
      ...numbered("Y", (n) => `1Y${n}`, 0, 4),
    },
  },
  "decoder-3to8": {
    type: "sn74138",
    pins: { A0: "A", A1: "B", A2: "C", E1: "G1", E2: "G2A", E3: "G2B" },
  },
  "encoder-8to3": { type: "sn74148" },
  dff: {
    type: "sn7474",
    pins: {
      D: "1D",
      IN: "1D",
      CLK: "1CLK",
      CLR_BAR: "1CLR",
      SET_BAR: "1PRE",
      Q: "1Q",
      OUT: "1Q",
      Q_BAR: "1QN",
    },
  },
  "jk-ff": {
    type: "sn7476",
    pins: {
      J: "1J",
      K: "1K",
      CLK: "1CLK",
      CLR: "1CLR",
      CLR_BAR: "1CLR",
      SET: "1PRE",
      SET_BAR: "1PRE",
      Q: "1Q",
      OUT: "1Q",
      Q_BAR: "1QN",
    },
  },
  "sr-latch": {
    type: "sn74279",
    pins: { R: "1R", S: "1S1", S_2: "1S2", Q: "1Q", OUT: "1Q" },
  },
  "counter-4bit-async": {
    type: "sn7493",
    pins: { CLK_A: "CKA", CLK_B: "CKB" },
  },
  "counter-4bit-sync": {
    type: "sn74161",
    pins: {
      CLR_BAR: "CLR",
      LD_BAR: "LOAD",
      ...numbered("D", (n) => "ABCD"[n], 0, 4),
      ...numbered("Q", (n) => `Q${"ABCD"[n]}`, 0, 4),
    },
  },
  // a 4-bit register: loads on the rising edge of its strobe
  "io-port": {
    type: "sn74175",
    pins: {
      STB: "CLK",
      ...numbered("D", (n) => `${n + 1}D`, 0, 4),
      ...numbered("Q", (n) => `${n + 1}Q`, 0, 4),
    },
    high: ["CLR"],
  },
  rom: {
    type: "sn74288",
    pins: { CS: "CE", ...numbered("D", (n) => `O${n + 1}`) },
  },
  "nand-4in": { type: "sn7420" },
  "bcd-7seg": { type: "cd4511", pins: { VCC: "VDD", GND: "VSS" } },
  "comparator-4bit": {
    type: "sn7485",
    pins: { GT: "OGT", EQ: "OEQ", LT: "OLT" },
  },
  "shift-4bit": { type: "sn74194" },
  "shift-8bit": { type: "sn74164" },
  "register-8bit": {
    type: "sn74273",
    pins: {
      MR_BAR: "CLR",
      ...numbered("D", (n) => `${n + 1}D`),
      ...numbered("Q", (n) => `${n + 1}Q`),
    },
  },
};

/** Columns a lab chip covers, counted from pin 1. */
export function chipColumns(type: string): number {
  return getEntry(CHIPS[type].type)!.pins.length / 2;
}

/**
 * Where a chip's pin is on the board, as half and column counted from the
 * chip's left end. Chips stand with the notch to the right: pin 1 is at the
 * top right, so the inputs face the switches and VCC is at the bottom right.
 */
export function pinPlace(
  type: string,
  pin: string,
): { side: "top" | "bot"; column: number } {
  const name = pin.split(":")[0].toUpperCase();
  const { pins } = getEntry(CHIPS[type].type)!;
  const at = pins.indexOf(CHIPS[type].pins?.[name] ?? name);
  const half = pins.length / 2;
  return at < half
    ? { side: "top", column: half - 1 - at }
    : { side: "bot", column: at - half };
}
