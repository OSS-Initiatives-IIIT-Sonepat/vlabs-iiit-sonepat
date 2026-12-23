import { type ComponentInstance } from "@/labs/types";

// Full-wave BRIDGE rectifier, laid out in one line so that the board does the
// joining. Every column between two diodes is one corner of the bridge:
//
//   col 3 (−) ─D3▶─ col 6 (a1) ─D1▶─ col 9 (+) ─◀D2─ col 12 (a2) ─◀D4─ col 15 (−)
//
// a1 and a2 are the AC lines. Both (−) corners go to the ground rail, and one
// jumper takes (+) to the load at column 18.

const bridgeDiode = (
  id: string,
  col: number,
  row: "c" | "d",
  flip?: boolean,
): ComponentInstance => ({
  id,
  type: "diode",
  model: "1N4007",
  mountedAt: { board: "bb", col, row },
  flip,
});

const groundWire = (id: string, col: number): ComponentInstance => ({
  id,
  type: "wire",
  color: "black",
  from: { board: "bb", col, row: "a" },
  to: { board: "bb", rail: "gnd_top", col },
});

export const components: ComponentInstance[] = [
  { id: "bb", type: "breadboard" },

  {
    id: "ac_src",
    type: "dc-jack",
    mountedAt: { board: "bb", col: 1, row: "a" },
    terminals: [
      { board: "bb", col: 6, row: "a" }, // a1
      { board: "bb", col: 12, row: "a" }, // a2
    ],
  },

  bridgeDiode("d1", 6, "d"), // a1 -> (+)
  bridgeDiode("d2", 9, "c", true), // a2 -> (+)
  bridgeDiode("d3", 3, "c"), // (−) -> a1
  bridgeDiode("d4", 12, "d", true), // (−) -> a2
  groundWire("w_neg_d3", 3),
  groundWire("w_neg_d4", 15),

  {
    id: "w_pos",
    type: "wire",
    color: "orange",
    from: { board: "bb", col: 9, row: "b" },
    to: { board: "bb", col: 18, row: "b" },
  },
  {
    id: "r_load",
    type: "resistor",
    ohms: 1000,
    mountedAt: { board: "bb", col: 18, row: "c" },
  },
  groundWire("w_rload_neg", 21),
  {
    id: "c1",
    type: "capacitor",
    capacitance: 100,
    mountedAt: { board: "bb", col: 18, row: "e" },
  },
  groundWire("w_c1_neg", 19),

  // Multimeter across the load, reading the DC output voltage.
  {
    id: "dmm",
    type: "potentiometer",
    mountedAt: { board: "bb", col: 1, row: "b" },
    probes: [
      { board: "bb", col: 18, row: "a" },
      { board: "bb", rail: "gnd_top", col: 23 },
    ],
  },
];
