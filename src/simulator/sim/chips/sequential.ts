/** Sequential 74xx: latches, flip-flops, counters, registers, memory. */

import type { ComponentInstance } from '../../model/types'
import { getEntry, paramOf } from '../../model/catalog'
import { defineLogic, readBits, writeBits } from './logic-kit'

// --------------------------------------------------- latches, flip-flops

defineLogic('sn74279', {
  powerOn: () => ({ q: [false, false, false, false] }),
  run(p, s) {
    const sets = [['1S1', '1S2'], ['2S'], ['3S1', '3S2'], ['4S']]
    sets.forEach((pins, i) => {
      // active-low; set wins when both are asserted, as on the real part
      if (pins.some((pin) => !p.in(pin))) s.q[i] = true
      else if (!p.in(`${i + 1}R`)) s.q[i] = false
      p.out(`${i + 1}Q`, s.q[i])
    })
  },
})

defineLogic('sn7475', {
  powerOn: () => ({ q: [false, false, false, false] }),
  run(p, s) {
    for (let i = 0; i < 4; i++) {
      if (p.in(i < 2 ? '12EN' : '34EN')) s.q[i] = p.in(`${i + 1}D`)
      p.out(`${i + 1}Q`, s.q[i])
      p.out(`${i + 1}QN`, !s.q[i])
    }
  },
})

defineLogic('sn7476', {
  clocks: ['1CLK', '2CLK'],
  powerOn: () => ({ q: [false, false] }),
  run(p, s) {
    for (let i = 0; i < 2; i++) {
      const u = i + 1
      const pre = !p.in(`${u}PRE`)
      const clr = !p.in(`${u}CLR`)
      if (pre || clr) {
        s.q[i] = pre
      } else if (p.fall(`${u}CLK`)) {
        const j = p.in(`${u}J`)
        const k = p.in(`${u}K`)
        s.q[i] = j && k ? !s.q[i] : j ? true : k ? false : s.q[i]
      }
      p.out(`${u}Q`, s.q[i])
      p.out(`${u}QN`, pre && clr ? true : !s.q[i])
    }
  },
})

/** n D flip-flops on one rising clock with one active-low clear. */
function dRegister(model: string, n: number, complement: boolean): void {
  const units = Array.from({ length: n }, (_, i) => i + 1)
  const d = units.map((u) => `${u}D`)
  defineLogic(model, {
    clocks: ['CLK'],
    powerOn: () => ({ q: 0 }),
    run(p, s) {
      if (!p.in('CLR')) s.q = 0
      else if (p.rise('CLK')) s.q = readBits(p, d)
      writeBits(p, units.map((u) => `${u}Q`), s.q)
      if (complement) writeBits(p, units.map((u) => `${u}QN`), ~s.q)
    },
  })
}

dRegister('sn74175', 4, true)
dRegister('sn74273', 8, false)

// -------------------------------------------------------------- counters

const Q4 = ['QA', 'QB', 'QC', 'QD']

/** 4-bit synchronous counter; the '163 clears on the clock, the '161 at once. */
function syncCounter(model: string, clearOnClock: boolean): void {
  defineLogic(model, {
    clocks: ['CLK'],
    powerOn: () => ({ n: 0 }),
    run(p, s) {
      const clear = !p.in('CLR')
      if (p.rise('CLK')) {
        if (clear) s.n = 0
        else if (!p.in('LOAD')) s.n = readBits(p, ['A', 'B', 'C', 'D'])
        else if (p.in('ENP') && p.in('ENT')) s.n = (s.n + 1) & 15
      }
      if (clear && !clearOnClock) s.n = 0
      writeBits(p, Q4, s.n)
      p.out('RCO', s.n === 15 && p.in('ENT'))
    },
  })
}

syncCounter('sn74161', false)
syncCounter('sn74163', true)

/** Ripple counter: a ÷2 stage on CKA and a ÷`high` stage on CKB, falling edge. */
function rippleCounter(model: string, high: number, presetTo9: boolean): void {
  defineLogic(model, {
    clocks: ['CKA', 'CKB'],
    powerOn: () => ({ a: 0, b: 0 }),
    run(p, s) {
      if (presetTo9 && p.in('R91') && p.in('R92')) {
        s.a = 1
        s.b = 4
      } else if (p.in('R01') && p.in('R02')) {
        s.a = s.b = 0
      } else {
        if (p.fall('CKA')) s.a ^= 1
        if (p.fall('CKB')) s.b = (s.b + 1) % high
      }
      writeBits(p, Q4, s.a | (s.b << 1))
    },
  })
}

rippleCounter('sn7490', 5, true)
rippleCounter('sn7493', 8, false)

// ------------------------------------------------------- shift registers

const Q8 = ['QA', 'QB', 'QC', 'QD', 'QE', 'QF', 'QG', 'QH']

defineLogic('sn74164', {
  clocks: ['CLK'],
  powerOn: () => ({ q: 0 }),
  run(p, s) {
    if (!p.in('CLR')) s.q = 0
    else if (p.rise('CLK')) s.q = ((s.q << 1) | (p.in('A') && p.in('B') ? 1 : 0)) & 255
    writeBits(p, Q8, s.q)
  },
})

defineLogic('sn74194', {
  clocks: ['CLK'],
  powerOn: () => ({ q: 0 }),
  run(p, s) {
    if (!p.in('CLR')) {
      s.q = 0
    } else if (p.rise('CLK')) {
      const mode = readBits(p, ['S0', 'S1'])
      if (mode === 1) s.q = ((s.q << 1) | (p.in('SR') ? 1 : 0)) & 15 // QA → QD
      if (mode === 2) s.q = (s.q >> 1) | (p.in('SL') ? 8 : 0) // QD → QA
      if (mode === 3) s.q = readBits(p, ['A', 'B', 'C', 'D'])
    }
    writeBits(p, Q4, s.q)
  },
})

defineLogic('sn74595', {
  clocks: ['SRCLK', 'RCLK'],
  powerOn: () => ({ shift: 0, latch: 0 }),
  run(p, s) {
    // tied clocks latch the word as it was BEFORE this shift
    if (p.rise('RCLK')) s.latch = s.shift
    if (!p.in('SRCLR')) s.shift = 0
    else if (p.rise('SRCLK')) s.shift = ((s.shift << 1) | (p.in('SER') ? 1 : 0)) & 255
    writeBits(p, Q8, p.in('OE') ? null : s.latch)
    p.out('QHS', (s.shift & 128) !== 0)
  },
})

// ---------------------------------------------------------------- memory

defineLogic('sn74219', {
  powerOn: () => ({ cells: new Uint8Array(16) }),
  run(p, s) {
    const at = readBits(p, ['A0', 'A1', 'A2', 'A3'])
    const selected = !p.in('CS')
    const writing = selected && !p.in('WE')
    if (writing) s.cells[at] = readBits(p, ['D1', 'D2', 'D3', 'D4'])
    writeBits(p, ['O1', 'O2', 'O3', 'O4'], selected && !writing ? s.cells[at] : null)
  },
})

/** Hex bytes from the part's `data` param; anything missing or bad reads 0. */
function romImage(comp: ComponentInstance): number[] {
  const entry = getEntry(comp.type)
  const text = String((entry && paramOf(comp.params, entry, 'data')) ?? '')
  return text.split(/[\s,]+/).filter(Boolean).map((b) => parseInt(b, 16) & 255)
}

defineLogic('sn74288', {
  powerOn: (comp) => ({ bytes: romImage(comp) }),
  run(p, s) {
    const at = readBits(p, ['A0', 'A1', 'A2', 'A3', 'A4'])
    const outs = ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8']
    writeBits(p, outs, p.in('CE') ? null : (s.bytes[at] ?? 0))
  },
})
