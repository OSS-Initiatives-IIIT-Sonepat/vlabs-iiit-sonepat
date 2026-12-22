/** Combinational 74xx: gates, buffers, adder, comparator, muxes, decoders. */

import { defineLogic, readBits, writeBits, type LogicPins } from './logic-kit'

/** n identical gates whose pins are "<unit><input>" and "<unit>Y". */
function gates(model: string, units: number, inputs: string, f: (...v: boolean[]) => boolean): void {
  defineLogic(model, {
    run(p) {
      for (let u = 1; u <= units; u++) {
        p.out(`${u}Y`, f(...[...inputs].map((i) => p.in(`${u}${i}`))))
      }
    },
  })
}

gates('sn7402', 4, 'AB', (a, b) => !(a || b))
gates('sn74266', 4, 'AB', (a, b) => a === b)
gates('sn7410', 3, 'ABC', (a, b, c) => !(a && b && c))
gates('sn7411', 3, 'ABC', (a, b, c) => a && b && c)
gates('sn7420', 2, 'ABCD', (a, b, c, d) => !(a && b && c && d))
gates('sn7434', 6, 'A', (a) => a)

defineLogic('sn74125', {
  run(p) {
    for (let u = 1; u <= 4; u++) p.out(`${u}Y`, p.in(`${u}OE`) ? null : p.in(`${u}A`))
  },
})

defineLogic('sn74283', {
  run(p) {
    const sum = readBits(p, ['A1', 'A2', 'A3', 'A4']) + readBits(p, ['B1', 'B2', 'B3', 'B4']) + (p.in('C0') ? 1 : 0)
    writeBits(p, ['S1', 'S2', 'S3', 'S4', 'C4'], sum)
  },
})

defineLogic('sn7485', {
  run(p) {
    const a = readBits(p, ['A0', 'A1', 'A2', 'A3'])
    const b = readBits(p, ['B0', 'B1', 'B2', 'B3'])
    // equal words pass the cascade inputs on; "=" wins over the other two
    const eq = p.in('IEQ')
    const gt = p.in('IGT')
    const lt = p.in('ILT')
    p.out('OEQ', a === b && eq)
    p.out('OGT', a > b || (a === b && !eq && !lt))
    p.out('OLT', a < b || (a === b && !eq && !gt))
  },
})

defineLogic('sn74153', {
  run(p) {
    const sel = readBits(p, ['A', 'B'])
    for (const u of [1, 2]) p.out(`${u}Y`, !p.in(`${u}G`) && p.in(`${u}C${sel}`))
  },
})

defineLogic('sn74151', {
  run(p) {
    const y = !p.in('G') && p.in(`D${readBits(p, ['A', 'B', 'C'])}`)
    p.out('Y', y)
    p.out('W', !y)
  },
})

defineLogic('sn74157', {
  run(p) {
    const pick = p.in('S') ? 'B' : 'A'
    for (let u = 1; u <= 4; u++) p.out(`${u}Y`, !p.in('G') && p.in(`${u}${pick}`))
  },
})

/** Active-low one-of-n outputs. */
function oneLow(p: LogicPins, prefix: string, n: number, enabled: boolean, sel: number): void {
  for (let i = 0; i < n; i++) p.out(`${prefix}${i}`, !(enabled && i === sel))
}

defineLogic('sn74138', {
  run(p) {
    oneLow(p, 'Y', 8, p.in('G1') && !p.in('G2A') && !p.in('G2B'), readBits(p, ['A', 'B', 'C']))
  },
})

defineLogic('sn74139', {
  run(p) {
    for (const u of [1, 2]) oneLow(p, `${u}Y`, 4, !p.in(`${u}G`), readBits(p, [`${u}A`, `${u}B`]))
  },
})

defineLogic('sn74148', {
  run(p) {
    const enabled = !p.in('EI')
    let top = -1
    if (enabled) for (let i = 0; i < 8; i++) if (!p.in(`I${i}`)) top = i
    writeBits(p, ['A0', 'A1', 'A2'], top < 0 ? 7 : 7 - top)
    p.out('GS', top < 0)
    p.out('EO', !(enabled && top < 0))
  },
})
