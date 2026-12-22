import { type ComponentInstance } from "@/labs/types";

/**
 * NPN (BC547) common-base characteristics circuit.
 *
 * Breadboard column strips (rows a-e share a strip):
 *   col 20   : +V_CC node         -> milliammeter am_ic (+)
 *   col 23  : collector (C)      -> am_ic (-), voltmeter (+)
 *   col 24  : base (B) = GND     -> DMM (+), voltmeter (-)
 *   col 25  : emitter (E)        -> DMM (-), wire to R_E
 *   col 29-32: R_E (470 ohm)     -> am_ie (+) at col 32
 *   col 36  : -V_EE node         -> am_ie (-), V_EE supply (-)
 *
 * The BC547 is mounted with its base (middle lead) at col 24, so the three
 * leads fan into col 23 (C), 24 (B) and 25 (E) — one hole each.
 *
 * V_EE supply: (+) on GND rail (base), (-) on col 36, so the emitter sits
 * below the base (forward-biased E-B junction).
 * V_CC supply: (+) on vcc_top rail, (-) on gnd_top rail.
 * Instruments use terminals/probes only (no wire components).
 */
export const components: ComponentInstance[] = [
  { id: "bb", type: "breadboard" },

  // Transistor: base (middle lead) at col 24 -> C = col 23, B = col 24, E = col 25
  {
    id: "q1",
    type: "npn-bjt",
    mountedAt: { board: "bb", col: 24, row: "c" },
  },

  // Emitter series resistor, spans col 29 -> 32
  {
    id: "r_e",
    type: "resistor",
    ohms: 470,
    mountedAt: { board: "bb", col: 29, row: "c" },
  },

  // Base to common (ground) rail
  {
    id: "w_base_gnd",
    type: "wire",
    color: "black",
    from: { board: "bb", col: 24, row: "a" },
    to: { board: "bb", rail: "gnd_top", col: 24 },
  },

  // Emitter to R_E
  {
    id: "w_e_re",
    type: "wire",
    color: "white",
    from: { board: "bb", col: 25, row: "a" },
    to: { component: "r_e", end: "p1" },
  },

  // +V_CC rail to col 20
  {
    id: "w_vcc",
    type: "wire",
    color: "red",
    from: { board: "bb", rail: "vcc_top", col: 20 },
    to: { board: "bb", col: 20, row: "a" },
  },

  // Emitter supply V_EE: [0] = + on GND rail (base), [1] = - on col 36
  {
    id: "psu_ee",
    type: "dc-jack",
    mountedAt: { board: "bb", col: 1, row: "a" },
    terminals: [
      { board: "bb", rail: "gnd_top", col: 36 },
      { board: "bb", col: 36, row: "b" },
    ],
  },

  // Collector supply V_CC
  {
    id: "psu_cc",
    type: "dc-jack",
    mountedAt: { board: "bb", col: 1, row: "b" },
    terminals: [
      { board: "bb", rail: "vcc_top", col: 4 },
      { board: "bb", rail: "gnd_top", col: 4 },
    ],
  },

  // DMM across the E-B junction: + on base, - on emitter, reads V_EB
  {
    id: "dmm",
    type: "potentiometer",
    mountedAt: { board: "bb", col: 1, row: "c" },
    probes: [
      { board: "bb", col: 24, row: "d" },
      { board: "bb", col: 25, row: "b" },
    ],
  },

  // I_E milliammeter: + on R_E side (col 32), - on V_EE side (col 36)
  {
    id: "am_ie",
    type: "ammeter",
    mountedAt: { board: "bb", col: 1, row: "d" },
    probes: [
      { board: "bb", col: 32, row: "a" },
      { board: "bb", col: 36, row: "a" },
    ],
  },

  // I_C milliammeter: + on V_CC node (col 20), - on collector (col 23)
  {
    id: "am_ic",
    type: "ammeter",
    mountedAt: { board: "bb", col: 1, row: "f" },
    probes: [
      { board: "bb", col: 20, row: "b" },
      { board: "bb", col: 23, row: "a" },
    ],
  },

  // V_CB voltmeter: + on collector, - on base
  {
    id: "vm_cb",
    type: "voltmeter",
    mountedAt: { board: "bb", col: 1, row: "e" },
    probes: [
      { board: "bb", col: 23, row: "b" },
      { board: "bb", col: 24, row: "b" },
    ],
  },
];
