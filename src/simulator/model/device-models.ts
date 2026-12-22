/**
 * Part numbers a semiconductor can be set to, and the numbers behind each.
 *
 * The catalog offers these names as options; the analog models read the
 * values. A new part number is one more line here.
 */

export interface DiodeModel {
  /** saturation current (A) */
  isat: number
  /** emission coefficient */
  n: number
  /** reverse voltage where it breaks down (V), from the datasheet */
  vbr: number
}

export interface BjtModel {
  is: number
  /** forward gain (hFE) */
  bf: number
  br: number
}

export interface MosfetModel {
  /** transconductance (A/V²) */
  k: number
  /** threshold (V), positive for both channel types */
  vth: number
  lambda: number
}

export const DIODE_MODELS: Record<string, DiodeModel> = {
  '1N4148': { isat: 1e-12, n: 1.2, vbr: 100 },
  '1N4007': { isat: 7e-9, n: 1.8, vbr: 1000 },
  '1N5819': { isat: 3.2e-5, n: 1.37, vbr: 40 },
}

export const BJT_MODELS: Record<string, BjtModel> = {
  custom: { is: 1e-14, bf: 150, br: 3 },
  '2N3904': { is: 1e-14, bf: 150, br: 3 },
  '2N2222': { is: 1.4e-14, bf: 200, br: 3 },
  BC547: { is: 1.8e-14, bf: 290, br: 3 },
  '2N3906': { is: 1e-14, bf: 150, br: 3 },
  '2N2907': { is: 1.4e-14, bf: 200, br: 3 },
  BC557: { is: 1.8e-14, bf: 250, br: 3 },
}

export const MOSFET_MODELS: Record<string, MosfetModel> = {
  custom: { k: 0.1, vth: 2, lambda: 0.01 },
  '2N7000': { k: 0.1, vth: 2, lambda: 0.01 },
  BS170: { k: 0.15, vth: 1.8, lambda: 0.01 },
  IRLZ44N: { k: 30, vth: 1.8, lambda: 0.01 },
  BS250: { k: 0.05, vth: 2.5, lambda: 0.01 },
  IRF9540: { k: 8, vth: 3.5, lambda: 0.01 },
}

/** The named model, or the table's first entry when the name is unknown. */
export function modelOf<T>(table: Record<string, T>, name: string): T {
  return Object.keys(table).includes(name) ? table[name] : Object.values(table)[0]
}
