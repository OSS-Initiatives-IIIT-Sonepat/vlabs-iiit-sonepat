import { type ComponentInstance } from "@/labs/types";

/**
 * Centre-tapped full-wave rectifier.
 * Each half of the secondary is 12 V rms. CT is the load return.
 * The diodes face each other: both cathodes plug into column 9, so the board
 * itself joins them, and one jumper takes the output to column 16.
 */
export const components: ComponentInstance[] = [
  { id: "bb", type: "breadboard" },
  {
    id: "t1",
    type: "transformer",
    label: "12-0-12 V",
    secondary: "12-0-12V",
    rating: "2 VA",
    mountedAt: { board: "bb", col: 2, row: "a" },
  },
  {
    id: "w_s1",
    type: "wire",
    color: "red",
    from: { transformer: "t1", pin: "S1" },
    to: { board: "bb", col: 6, row: "a" },
  },
  {
    id: "w_ct",
    type: "wire",
    color: "black",
    from: { transformer: "t1", pin: "CT" },
    to: { board: "bb", rail: "gnd_top", col: 9 },
  },
  {
    id: "w_s2",
    type: "wire",
    color: "blue",
    from: { transformer: "t1", pin: "S2" },
    to: { board: "bb", col: 12, row: "a" },
  },
  {
    id: "d1",
    type: "diode",
    model: "1N4007",
    mountedAt: { board: "bb", col: 6, row: "c" },
  },
  {
    id: "d2",
    type: "diode",
    model: "1N4007",
    mountedAt: { board: "bb", col: 9, row: "d" },
    flip: true,
  },
  {
    id: "w_pos",
    type: "wire",
    color: "orange",
    from: { board: "bb", col: 9, row: "b" },
    to: { board: "bb", col: 16, row: "b" },
  },
  {
    id: "r_load",
    type: "resistor",
    ohms: 1000,
    mountedAt: { board: "bb", col: 16, row: "c" },
  },
  {
    id: "w_rl_gnd",
    type: "wire",
    color: "black",
    from: { board: "bb", col: 19, row: "a" },
    to: { board: "bb", rail: "gnd_top", col: 19 },
  },
  {
    id: "c1",
    type: "capacitor",
    capacitance: 100,
    mountedAt: { board: "bb", col: 16, row: "e" },
  },
  {
    id: "w_c_gnd",
    type: "wire",
    color: "black",
    from: { board: "bb", col: 17, row: "a" },
    to: { board: "bb", rail: "gnd_top", col: 17 },
  },
  {
    id: "vm",
    type: "voltmeter",
    label: "Vdc",
    mountedAt: { board: "bb", col: 1, row: "a" },
    probes: [
      { board: "bb", col: 16, row: "a" },
      { board: "bb", rail: "gnd_top", col: 21 },
    ],
  },
  {
    id: "scope",
    type: "oscilloscope",
    mountedAt: { board: "bb", col: 1, row: "b" },
    probes: [
      { board: "bb", col: 9, row: "a" },
      { board: "bb", rail: "gnd_top", col: 13 },
    ],
  },
];
