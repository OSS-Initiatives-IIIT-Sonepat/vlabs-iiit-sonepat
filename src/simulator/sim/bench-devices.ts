/**
 * Bench parts: meters, oscilloscope, AC source, transformers, bridge rectifier.
 * Each registers itself; see device-api.ts for the contract.
 */

import type { ComponentInstance, ComponentTelemetry, ParamValue, ScopeTrace } from '../model/types'
import type { CatalogEntry } from '../model/catalog'
import { DIODE_MODELS, modelOf } from '../model/device-models'
import {
  BaseDevice,
  VT,
  asNumber,
  asString,
  clampResistance,
  expSafe,
  expSafeDeriv,
  registerDevice,
  vAt,
} from './device-api'
import { pnLimit } from './mna'
import type { StampContext } from './mna'

// ---------------------------------------------------------------- meters

const PREFIXES: [number, string][] = [
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
]

/** Four significant digits with a unit prefix, the way a DMM shows it. */
export function formatReading(value: number, unit: string): string {
  if (!Number.isFinite(value)) return 'OL'
  const a = Math.abs(value)
  if (a < 1e-7) return `0.000 ${unit}`
  // compare the rounded value, so 0.99999 reads 1.000 and not 1000.0 m
  const [scale, prefix] = PREFIXES.find(([s]) => a * 1.00005 >= s) ?? PREFIXES[PREFIXES.length - 1]
  const scaled = value / scale
  const whole = Math.max(1, Math.floor(Math.log10(Math.abs(scaled) * 1.00005)) + 1)
  return `${scaled.toFixed(Math.max(0, 4 - whole))} ${prefix}${unit}`
}

type Quantity = 'V' | 'A' | 'Ω'

/** Averaging window (s): a whole number of 50 Hz and of 60 Hz cycles. */
const METER_WINDOW = 0.1
const VOLTMETER_R = 1e7
const AMMETER_R = 0.01
/** Ohms range: test voltage behind a known resistor. */
const OHMS_V = 1
const OHMS_R = 1e4
const OHMS_MAX = 5e7

/**
 * Multimeter, voltmeter or ammeter, by its `mode`. Pins: [+, COM].
 * DC modes show the mean over the window, AC modes the RMS of what is left
 * after the mean is taken out.
 */
class MeterDevice extends BaseDevice {
  private quantity: Quantity = 'V'
  private ac = false
  private r = VOLTMETER_R
  private i = 0
  private dt = 0
  private span = 0
  private sum = 0
  private sumSq = 0
  private shown = 0
  private filled = false

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.setMode(this.str('mode', 'DC V'))
  }

  private setMode(mode: string): void {
    this.ac = mode.startsWith('AC')
    this.quantity = mode === 'Ohm' ? 'Ω' : mode.endsWith('A') ? 'A' : 'V'
    this.r = { V: VOLTMETER_R, A: AMMETER_R, Ω: OHMS_R }[this.quantity]
    this.span = this.sum = this.sumSq = this.shown = 0
    this.filled = false
  }

  beginStep(_time: number, dt: number): void {
    this.dt = dt
  }

  stamp(ctx: StampContext): void {
    if (this.quantity === 'Ω') ctx.addNorton(this.nodes[0], this.nodes[1], OHMS_V, this.r)
    else ctx.addConductance(this.nodes[0], this.nodes[1], 1 / this.r)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i = (this.quantity === 'Ω' ? v - OHMS_V : v) / this.r
    const q = this.quantity === 'A' ? this.i : v
    this.span += this.dt
    this.sum += q * this.dt
    this.sumSq += q * q * this.dt
    const full = this.span >= METER_WINDOW - this.dt / 2
    // until the first window fills, show the best estimate so far
    if (full || !this.filled) this.shown = this.average()
    if (full) {
      this.filled = true
      this.span = this.sum = this.sumSq = 0
    }
  }

  private average(): number {
    if (!(this.span > 0)) return 0
    const mean = this.sum / this.span
    if (this.quantity === 'Ω') {
      const ohms = (mean * OHMS_R) / (OHMS_V - mean)
      return mean >= OHMS_V || ohms > OHMS_MAX ? Infinity : ohms
    }
    return this.ac ? Math.sqrt(Math.max(this.sumSq / this.span - mean * mean, 0)) : mean
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'mode') this.setMode(asString(value, 'DC V'))
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
    t.reading = {
      value: this.shown,
      unit: this.quantity,
      text: formatReading(this.shown, this.quantity),
    }
  }
}

// ------------------------------------------------------------- wattmeter

/** Mean of v·i over the meters' window. Pins: [M, L, C, V]; the current coil is M–L. */
class WattmeterDevice extends BaseDevice {
  private dt = 0
  private span = 0
  private energy = 0
  private i = 0
  private shown = 0
  private filled = false

  beginStep(_time: number, dt: number): void {
    this.dt = dt
  }

  stamp(ctx: StampContext): void {
    const [m, l, c, v] = this.nodes
    ctx.addConductance(m, l, 1 / AMMETER_R)
    ctx.addConductance(v, c, 1 / VOLTMETER_R)
  }

  endStep(x: Float64Array): void {
    const [m, l, c, v] = this.nodes.map((n) => vAt(x, n))
    this.i = (m - l) / AMMETER_R
    this.span += this.dt
    // the pressure coil measures from the line the current flows in, C, to V
    this.energy += (c - v) * this.i * this.dt
    const full = this.span >= METER_WINDOW - this.dt / 2
    if (full || !this.filled) this.shown = this.span > 0 ? this.energy / this.span : 0
    if (full) {
      this.filled = true
      this.span = this.energy = 0
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
    t.power = this.shown
    t.reading = { value: this.shown, unit: 'W', text: formatReading(this.shown, 'W') }
  }
}

// ------------------------------------------------------------- AC source

/** Mains-style sine source, set by its RMS voltage. Pins: [L, N]. */
class AcSourceDevice extends BaseDevice {
  private readonly rout = clampResistance(this.num('resistance', 0.1))
  private rms = this.num('voltage', 12)
  private frequency = this.num('frequency', 50)
  private phase = (this.num('phase', 0) / 360 + 1) % 1
  private vNow = 0
  private i = 0

  beginStep(_time: number, dt: number): void {
    // accumulate phase, so turning the frequency knob never jumps the wave
    this.phase = (this.phase + this.frequency * dt) % 1
    this.vNow = this.rms * Math.SQRT2 * Math.sin(2 * Math.PI * this.phase)
  }

  stamp(ctx: StampContext): void {
    ctx.addNorton(this.nodes[0], this.nodes[1], this.vNow, this.rout)
  }

  endStep(x: Float64Array): void {
    this.i = (this.vNow - (vAt(x, this.nodes[0]) - vAt(x, this.nodes[1]))) / this.rout
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'voltage') this.rms = asNumber(value, this.rms)
    if (key === 'frequency') this.frequency = Math.max(asNumber(value, this.frequency), 0)
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

// ----------------------------------------------------------- transformer

/**
 * Transformer with any number of secondaries, wound as the catalog pins say:
 * P1/P2 is the primary, and every following pair of neighbours in
 * S1 [CT] S2 is one winding, so a centre tap makes two half windings.
 *
 * Each winding is an ideal coil behind its copper resistance; the shared core
 * has a magnetising inductance, which is why DC does not get through, and
 * may have losses; a winding may leak some of its flux. The core voltage is
 * eliminated by hand, leaving a plain conductance stamp.
 */
class TransformerDevice extends BaseDevice {
  /** [+node, −node, turns relative to the primary, conductance] per winding */
  private readonly windings: [number, number, number, number][] = []
  /** resistance, leakage inductance, current, and its part carried over, per winding */
  private readonly series: { r: number; l: number; i: number; past: number }[] = []
  /** conductance that draws the core loss */
  private readonly gCore: number
  private readonly lm = Math.max(this.num('magnetising', 10), 1e-6)
  private iMag = 0
  private gMag = 0
  private i = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    const at = (pin: string) => nodes[entry.pins.indexOf(pin)]
    const taps = entry.pins.filter((p) => !p.startsWith('P'))
    const rated = Math.max(this.num('primary', 230), 1e-3)
    const ratio = this.num('secondary', 12) / rated
    const wind = (a: number, b: number, turns: number, r: number, l: number) => {
      this.windings.push([a, b, turns, 1 / r])
      this.series.push({ r, l: Math.max(l, 0), i: 0, past: 0 })
    }
    wind(at('P1'), at('P2'), 1, clampResistance(this.num('primaryResistance', 10)), this.num('primaryLeakage', 0))
    const r = clampResistance(this.num('secondaryResistance', 0.2))
    for (let k = 1; k < taps.length; k++)
      wind(at(taps[k - 1]), at(taps[k]), ratio, r, this.num('secondaryLeakage', 0))
    const loss = this.num('coreResistance', 0)
    this.gCore = loss > 0 ? 1 / loss : 0
  }

  beginStep(_time: number, dt: number): void {
    this.gMag = dt / this.lm
    this.series.forEach((s, k) => {
      const g = 1 / (s.r + s.l / dt)
      this.windings[k][3] = g
      s.past = (g * s.l * s.i) / dt
    })
  }

  private denominator(): number {
    let d = this.gMag + this.gCore
    for (const [, , n, g] of this.windings) d += n * n * g
    return d
  }

  /** What the past alone would put on the core: ampere-turns at zero volts. */
  private carried(): number {
    let j = -this.iMag
    for (let k = 0; k < this.series.length; k++) j += this.windings[k][2] * this.series[k].past
    return j
  }

  stamp(ctx: StampContext): void {
    const d = this.denominator()
    const carried = this.carried()
    for (let k = 0; k < this.windings.length; k++) {
      const [a, b, n, g] = this.windings[k]
      ctx.addConductance(a, b, g)
      // the core voltage pushes back on every winding
      const push = this.series[k].past - (carried * n * g) / d
      ctx.addCurrent(a, -push)
      ctx.addCurrent(b, push)
      for (const [c, e, m, h] of this.windings) {
        const y = (n * g * m * h) / d
        ctx.addElement(a, c, -y)
        ctx.addElement(a, e, y)
        ctx.addElement(b, c, y)
        ctx.addElement(b, e, -y)
      }
    }
  }

  endStep(x: Float64Array): void {
    let vCore = this.carried()
    for (const [a, b, n, g] of this.windings) vCore += n * g * (vAt(x, a) - vAt(x, b))
    vCore /= this.denominator()
    this.iMag += this.gMag * vCore
    this.windings.forEach(([a, b, n, g], k) => {
      this.series[k].i = g * (vAt(x, a) - vAt(x, b) - n * vCore) + this.series[k].past
    })
    this.i = this.series[0].i
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

// ------------------------------------------------------ bridge rectifier

/** Four diodes in one package. Pins: [AC1, AC2, +, −]. */
class BridgeDevice extends BaseDevice {
  readonly nonlinear: boolean = true
  private readonly isat: number
  private readonly nVt: number
  private readonly pairs: [number, number][]
  private readonly last = [0, 0, 0, 0]
  private i = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    const m = modelOf(DIODE_MODELS, this.str('model', '1N4007'))
    this.isat = m.isat
    this.nVt = m.n * VT
    const [ac1, ac2, plus, minus] = nodes
    this.pairs = [[ac1, plus], [ac2, plus], [minus, ac1], [minus, ac2]]
  }

  stamp(ctx: StampContext, x: Float64Array): void {
    for (let k = 0; k < 4; k++) {
      const [a, c] = this.pairs[k]
      const v = pnLimit(vAt(x, a) - vAt(x, c), this.last[k])
      this.last[k] = v
      const g = (this.isat * expSafeDeriv(v / this.nVt)) / this.nVt + 1e-12
      const ieq = this.isat * (expSafe(v / this.nVt) - 1) - g * v
      ctx.addConductance(a, c, g)
      ctx.addCurrent(a, -ieq)
      ctx.addCurrent(c, ieq)
    }
  }

  endStep(x: Float64Array): void {
    this.i = 0
    for (let k = 0; k < 2; k++) {
      const [a, c] = this.pairs[k]
      this.i += this.isat * (expSafe((vAt(x, a) - vAt(x, c)) / this.nVt) - 1)
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

// ----------------------------------------------------- mains transformer

/** Two equal half windings about a centre tap, fed by the mains. Pins: [S1, CT, S2]. */
class MainsTransformerDevice extends BaseDevice {
  private readonly rout = clampResistance(this.num('resistance', 0.2))
  private rms = this.num('voltage', 12)
  private frequency = this.num('frequency', 50)
  private phase = 0
  private vNow = 0
  private i = 0

  beginStep(_time: number, dt: number): void {
    this.phase = (this.phase + this.frequency * dt) % 1
    this.vNow = this.rms * Math.SQRT2 * Math.sin(2 * Math.PI * this.phase)
  }

  stamp(ctx: StampContext): void {
    const [s1, ct, s2] = this.nodes
    ctx.addNorton(s1, ct, this.vNow, this.rout)
    ctx.addNorton(ct, s2, this.vNow, this.rout)
  }

  endStep(x: Float64Array): void {
    this.i = (this.vNow - (vAt(x, this.nodes[0]) - vAt(x, this.nodes[1]))) / this.rout
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'voltage') this.rms = asNumber(value, this.rms)
    if (key === 'frequency') this.frequency = Math.max(asNumber(value, this.frequency), 0)
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

// ----------------------------------------------------------- oscilloscope

const SCOPE_R = 1e7
const DIVISIONS = 10
/** points across the screen */
const SCOPE_POINTS = 400
/** captured time, in screens: a slow signal on a fast sweep still finds its trigger */
const SCOPE_SCREENS = 12
/** a running scope repaints at most this often (s of simulated time) */
const SCOPE_REFRESH = 0.1
/** below this a trace is a flat line, not a signal (V) */
const SCOPE_NOISE = 1e-5

/** One-channel oscilloscope. Pins: [CH1, GND]. */
class OscilloscopeDevice extends BaseDevice {
  private span = 0
  private ac = false
  private readonly size = Math.ceil(SCOPE_POINTS * SCOPE_SCREENS)
  private readonly ts = new Float64Array(this.size)
  private readonly vs = new Float64Array(this.size)
  private head = 0
  private count = 0
  private now = 0
  private shown: ScopeTrace | null = null
  private shownAt = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.ac = this.str('coupling', 'DC') === 'AC'
    this.setTimebase(this.num('timePerDiv', 1e-3))
  }

  private setTimebase(perDiv: number): void {
    this.span = DIVISIONS * Math.max(perDiv, 1e-9)
    this.count = this.head = 0
    this.shown = null
  }

  beginStep(time: number, dt: number): void {
    this.now = time + dt
  }

  stamp(ctx: StampContext): void {
    ctx.addConductance(this.nodes[0], this.nodes[1], 1 / SCOPE_R)
  }

  endStep(x: Float64Array): void {
    const last = this.count ? this.ts[(this.head + this.size - 1) % this.size] : -Infinity
    if (this.now - last < (this.span / SCOPE_POINTS) * 0.999) return
    this.ts[this.head] = this.now
    this.vs[this.head] = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.head = (this.head + 1) % this.size
    this.count = Math.min(this.count + 1, this.size)
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'timePerDiv') this.setTimebase(asNumber(value, this.span / DIVISIONS))
    if (key === 'coupling') {
      this.ac = value === 'AC'
      this.shown = null
    }
  }

  private capture(): ScopeTrace | null {
    const n = this.count
    if (n < 2) return null
    const at = (k: number) => (this.head - n + k + this.size) % this.size
    const t = (k: number) => this.ts[at(k)]
    const v = (k: number) => this.vs[at(k)]
    const end = t(n - 1)

    let lo = Infinity
    let hi = -Infinity
    for (let k = 0; k < n; k++) {
      lo = Math.min(lo, v(k))
      hi = Math.max(hi, v(k))
    }
    // rising edges through the middle, re-armed only after a clear dip
    const mid = (lo + hi) / 2
    const arm = mid - (hi - lo) * 0.1
    const edges: number[] = []
    let armed = false
    if (hi - lo > SCOPE_NOISE) {
      for (let k = 1; k < n; k++) {
        if (v(k - 1) < arm) armed = true
        if (armed && v(k - 1) < mid && v(k) >= mid) {
          edges.push(t(k - 1) + ((mid - v(k - 1)) / (v(k) - v(k - 1))) * (t(k) - t(k - 1)))
          armed = false
        }
      }
    }
    // the latest edge that still leaves a full screen after it
    let start = Math.max(end - this.span, t(0))
    for (const e of edges) if (e + this.span <= end) start = e

    const out: number[] = []
    let k = 1
    for (let p = 0; p < SCOPE_POINTS; p++) {
      const tp = start + (p / (SCOPE_POINTS - 1)) * this.span
      if (tp > end + 1e-12) break
      while (k < n - 1 && t(k) < tp) k++
      const f = (tp - t(k - 1)) / (t(k) - t(k - 1))
      out.push(v(k - 1) + Math.min(Math.max(f, 0), 1) * (v(k) - v(k - 1)))
    }
    // average over whole periods when there are any
    const from = edges.length > 1 ? edges[0] : t(0)
    const to = edges.length > 1 ? edges[edges.length - 1] : end
    let area = 0
    let time = 0
    for (let j = 1; j < n; j++) {
      if (t(j - 1) < from || t(j) > to) continue
      area += ((v(j) + v(j - 1)) / 2) * (t(j) - t(j - 1))
      time += t(j) - t(j - 1)
    }
    const mean = time > 0 ? area / time : v(n - 1)
    const shift = this.ac ? mean : 0
    return {
      v: out.map((y) => y - shift),
      timePerDiv: this.span / DIVISIONS,
      min: lo - shift,
      max: hi - shift,
      vpp: hi - lo,
      mean,
      frequency: edges.length > 1 ? (edges.length - 1) / (to - from) : null,
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    if (!this.shown || this.now - this.shownAt >= SCOPE_REFRESH) {
      this.shown = this.capture()
      this.shownAt = this.now
    }
    const s = this.shown
    if (!s) return
    t.trace = s
    const flat = s.vpp <= SCOPE_NOISE
    t.reading = {
      value: flat ? s.mean : s.vpp,
      unit: 'V',
      text: flat ? `${formatReading(s.mean, 'V')} DC` : `${formatReading(s.vpp, 'V')}pp`,
    }
  }
}

registerDevice('mains_transformer', MainsTransformerDevice)
registerDevice('oscilloscope', OscilloscopeDevice)
registerDevice('meter', MeterDevice)
registerDevice('wattmeter', WattmeterDevice)
registerDevice('ac_source', AcSourceDevice)
registerDevice('transformer', TransformerDevice)
registerDevice('bridge_rectifier', BridgeDevice)
