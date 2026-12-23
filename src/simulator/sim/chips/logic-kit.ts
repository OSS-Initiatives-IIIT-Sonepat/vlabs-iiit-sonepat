/**
 * Everything a digital IC has in common: power, thresholds, clock edges,
 * output drive. A chip on top of it is only its state and its truth table.
 *
 *   defineLogic('sn7402', { run: (p) => p.out('1Y', !(p.in('1A') || p.in('1B'))) })
 *
 * Pins are the catalog names; VCC and GND are the supply. Levels are measured
 * against the chip's own GND. An unconnected input reads LOW. State is lost
 * with power.
 */

import type { ComponentInstance } from '../../model/types'
import {
  MIN_SUPPLY,
  PUSH_PULL_ROUT,
  registerChip,
  type ChipInstance,
  type ChipStepCtx,
} from '../chip-api'

export interface LogicPins {
  in(pin: string): boolean
  /** The pin went low→high since the last step. Only for pins in `clocks`. */
  rise(pin: string): boolean
  /** The pin went high→low since the last step. Only for pins in `clocks`. */
  fall(pin: string): boolean
  /** Drive an output; null leaves it floating (tri-state). */
  out(pin: string, high: boolean | null): void
}

export interface LogicDef<S> {
  /** Pins whose edges matter. */
  clocks?: string[]
  /** State at power-up. */
  powerOn?: (comp: ComponentInstance) => S
  /** Runs every step while powered: read inputs, update state, drive outputs. */
  run(p: LogicPins, state: S): void
}

export function defineLogic<S = undefined>(model: string, def: LogicDef<S>): void {
  const clocks = def.clocks ?? []

  registerChip(model, (comp): ChipInstance => {
    let state: S | null = null
    let powered = false
    let ctx: ChipStepCtx
    let vcc = 0
    let gnd = 0
    let levels: Record<string, boolean> = {}
    const driven = new Set<string>()
    const before = new Map<string, boolean>()
    const now = new Map<string, boolean>()

    const read = (pin: string): number => {
      const v = ctx.readPin(pin)
      return Number.isNaN(v) ? 0 : v
    }
    const pins: LogicPins = {
      in: (pin) => read(pin) - gnd > 0.5 * (vcc - gnd),
      rise: (pin) => now.get(pin) === true && before.get(pin) === false,
      fall: (pin) => now.get(pin) === false && before.get(pin) === true,
      out: (pin, high) => {
        if (high === null) {
          ctx.drivePin(pin, null)
          delete levels[pin]
          return
        }
        driven.add(pin)
        levels[pin] = high
        ctx.drivePin(pin, { v: high ? vcc : gnd, rout: PUSH_PULL_ROUT })
      },
    }

    return {
      comp,
      step(c: ChipStepCtx): void {
        ctx = c
        vcc = read('VCC')
        gnd = read('GND')
        if (vcc - gnd < MIN_SUPPLY) {
          for (const pin of driven) c.drivePin(pin, null)
          powered = false
          levels = {}
          return
        }
        if (!powered) {
          state = def.powerOn ? def.powerOn(comp) : null
          now.clear() // no edge can be seen before there is a first level
        }
        for (const pin of clocks) {
          const was = now.get(pin)
          if (was === undefined) before.delete(pin)
          else before.set(pin, was)
          now.set(pin, pins.in(pin))
        }
        powered = true
        def.run(pins, state as S)
      },
      outputs: () => ({ ...levels }),
    }
  })
}

/** Read pins as a number, least significant first. */
export function readBits(p: LogicPins, lsbFirst: readonly string[]): number {
  let n = 0
  for (let i = 0; i < lsbFirst.length; i++) if (p.in(lsbFirst[i])) n |= 1 << i
  return n
}

/** Drive pins from a number, least significant first; null floats them all. */
export function writeBits(p: LogicPins, lsbFirst: readonly string[], n: number | null): void {
  for (let i = 0; i < lsbFirst.length; i++) p.out(lsbFirst[i], n === null ? null : ((n >> i) & 1) === 1)
}
