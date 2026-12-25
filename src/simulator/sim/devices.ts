/**
 * Analog device models for the MNA solver.
 *
 * Every device exposes:
 *   beginStep(time, dt)  — companion-model updates (capacitor/inductor BE, …)
 *   stamp(ctx, x)        — called EVERY Newton-Raphson iteration; nonlinear
 *                          devices linearize around the candidate solution x
 *                          with pn-junction voltage limiting
 *   endStep(x)           — state / telemetry bookkeeping after convergence
 *   setRuntimeParam(k,v) — live tweaks (pot position, switch state, voltage…)
 *   fillTelemetry(t)     — write device-specific telemetry fields
 *
 * Node indices: -1 = ground, anything < 0 is treated as the 0V reference by
 * `vAt`. The engine never hands devices an unmapped pin (malformed components
 * are excluded before construction).
 */

import type { ComponentInstance, ComponentTelemetry, ParamValue } from '../model/types'
import { switchLabels, type CatalogEntry } from '../model/catalog'
import { BJT_MODELS, DIODE_MODELS, JFET_MODELS, MOSFET_MODELS, modelOf, type MosfetModel } from '../model/device-models'
import {
  BaseDevice,
  G_OFF,
  G_ON,
  VT,
  asBool,
  asNumber,
  asString,
  clampResistance,
  expSafe,
  expSafeDeriv,
  registerDevice,
  vAt,
  type DeviceIssue,
} from './device-api'
import { pnLimit } from './mna'
import type { StampContext } from './mna'

export { VT, G_ON, G_OFF }

// ------------------------------------------------------------- constants

/** LED forward voltage at 10mA, per color (V). */
export const LED_VF: Record<string, number> = {
  red: 1.8,
  green: 2.2,
  yellow: 2.0,
  blue: 3.0,
  white: 3.2,
}
/** LED current that gives full brightness (A). */
export const LED_FULL_CURRENT = 0.01
/** Sustained LED current above this burns it out (A). */
export const LED_BURN_CURRENT = 0.03
/** How long the over-current must be sustained to burn the LED (s). */
export const LED_BURN_TIME = 1e-3

// -------------------------------------------------------------- passives

class ResistorDevice extends BaseDevice {
  private g: number
  private i = 0
  private v = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.g = 1 / clampResistance(this.num('resistance', 1000))
  }

  stamp(ctx: StampContext): void {
    ctx.addConductance(this.nodes[0], this.nodes[1], this.g)
  }

  endStep(x: Float64Array): void {
    this.v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i = this.v * this.g
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'resistance') this.g = 1 / clampResistance(asNumber(value, 1 / this.g))
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
    t.power = this.i * this.v
  }
}

/**
 * How a capacitor or an inductor remembers its past: the derivative of its
 * state y (volts or amps) at the new time is `now·y − past`. Two past values
 * make it second order (BDF2), so a resonant circuit keeps its Q; the first
 * step, and one much longer than the last, use one (backward Euler).
 */
class History {
  y = 0
  now = 0
  past = 0
  private older = 0
  private lastDt = 0
  private dt = 0

  begin(dt: number): void {
    const w = this.lastDt > 0 ? dt / this.lastDt : Infinity
    this.dt = dt
    if (w > 2) {
      this.now = 1 / dt
      this.past = this.y / dt
    } else {
      this.now = (1 + 2 * w) / (1 + w) / dt
      this.past = ((1 + w) * this.y - ((w * w) / (1 + w)) * this.older) / dt
    }
  }

  end(y: number): void {
    this.older = this.y
    this.y = y
    this.lastDt = this.dt
  }
}

class CapacitorDevice extends BaseDevice {
  private c: number
  private readonly v = new History()
  private geq = 0
  private ieq = 0
  private i = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.c = Math.max(this.num('capacitance', 1e-5), 1e-15)
  }

  beginStep(_time: number, dt: number): void {
    // companion model of i = C·dv/dt
    this.v.begin(dt)
    this.geq = this.c * this.v.now
    this.ieq = this.c * this.v.past
  }

  stamp(ctx: StampContext): void {
    const a = this.nodes[0]
    const b = this.nodes[1]
    ctx.addConductance(a, b, this.geq)
    ctx.addCurrent(a, this.ieq)
    ctx.addCurrent(b, -this.ieq)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i = this.geq * v - this.ieq
    this.v.end(v)
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'capacitance') this.c = Math.max(asNumber(value, this.c), 1e-15)
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

class InductorDevice extends BaseDevice {
  private l: number
  private readonly i = new History()
  private geq = 0
  private ieq = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.l = Math.max(this.num('inductance', 0.01), 1e-12)
  }

  beginStep(_time: number, dt: number): void {
    // companion model of v = L·di/dt
    this.i.begin(dt)
    this.geq = 1 / (this.l * this.i.now)
    this.ieq = this.i.past / this.i.now
  }

  stamp(ctx: StampContext): void {
    const a = this.nodes[0]
    const b = this.nodes[1]
    ctx.addConductance(a, b, this.geq)
    // constant part of the branch current flows a→b
    ctx.addCurrent(a, -this.ieq)
    ctx.addCurrent(b, this.ieq)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i.end(this.geq * v + this.ieq)
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'inductance') this.l = Math.max(asNumber(value, this.l), 1e-12)
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i.y
  }
}

class PotentiometerDevice extends BaseDevice {
  private rTotal: number
  private pos: number

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.rTotal = clampResistance(this.num('resistance', 10000))
    this.pos = Math.min(Math.max(this.num('position', 0.5), 0), 1)
  }

  stamp(ctx: StampContext): void {
    // pins: [ccw, wiper, cw]; position 0 = wiper at ccw end
    const r1 = Math.max(this.rTotal * this.pos, 0.5)
    const r2 = Math.max(this.rTotal * (1 - this.pos), 0.5)
    ctx.addConductance(this.nodes[0], this.nodes[1], 1 / r1)
    ctx.addConductance(this.nodes[1], this.nodes[2], 1 / r2)
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'position') this.pos = Math.min(Math.max(asNumber(value, this.pos), 0), 1)
    else if (key === 'resistance') this.rTotal = clampResistance(asNumber(value, this.rTotal))
  }
}

class PhotoresistorDevice extends BaseDevice {
  private g: number
  private i = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.g = 0
    this.setLight(this.num('light', 0.5))
  }

  private setLight(light: number): void {
    const l = Math.min(Math.max(light, 0), 1)
    // R = 200Ω · 10^(3·(1−light)): 200Ω bright … 200kΩ dark
    this.g = 1 / (200 * Math.pow(10, 3 * (1 - l)))
  }

  stamp(ctx: StampContext): void {
    ctx.addConductance(this.nodes[0], this.nodes[1], this.g)
  }

  endStep(x: Float64Array): void {
    this.i = (vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])) * this.g
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'light') this.setLight(asNumber(value, 0.5))
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

// -------------------------------------------------------- semiconductors

/** Largest climb of the breakdown voltage past the knee per NR iteration (V). */
const KNEE_STEP = 0.1
/** Breakdown thermal voltage: sets how sharp the knee is. */
const BREAKDOWN_NVT = 0.02
/** Chosen so about 20 mA flows ~50 mV past the breakdown voltage. */
const BREAKDOWN_IS = 1.8e-3

/** A forward junction, plus the reverse breakdown knee at `vbr`. */
class DiodeDevice extends BaseDevice {
  readonly nonlinear: boolean = true
  /** saturation current (A) — LEDs override per color */
  protected isat: number
  /** n·Vt (V) — LEDs use n=2 */
  protected nVt: number
  /** reverse breakdown voltage (V); Infinity = never breaks down */
  protected vbr: number
  protected vLast = 0
  protected i = 0
  protected v = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    const m = modelOf(DIODE_MODELS, this.str('model', '1N4148'))
    this.isat = m.isat
    this.nVt = m.n * VT
    this.vbr = m.vbr
  }

  /** Current through the junction and its slope at `vd`. */
  private junction(vd: number): { i: number; g: number } {
    const uf = vd / this.nVt
    const i = this.isat * (expSafe(uf) - 1)
    const g = (this.isat * expSafeDeriv(uf)) / this.nVt + 1e-12
    if (vd > 0 || this.vbr === Infinity) return { i, g }
    const ub = -(vd + this.vbr) / BREAKDOWN_NVT
    return {
      i: i - BREAKDOWN_IS * expSafe(ub),
      g: g + (BREAKDOWN_IS * expSafeDeriv(ub)) / BREAKDOWN_NVT,
    }
  }

  stamp(ctx: StampContext, x: Float64Array): void {
    const a = this.nodes[0]
    const c = this.nodes[1]
    let vd = pnLimit(vAt(x, a) - vAt(x, c), this.vLast)
    if (this.vbr !== Infinity)
      vd = -pnLimit(-vd - this.vbr, -this.vLast - this.vbr, KNEE_STEP) - this.vbr
    this.vLast = vd
    const { i, g } = this.junction(vd)
    ctx.addConductance(a, c, g)
    const ieq = i - g * vd
    ctx.addCurrent(a, -ieq)
    ctx.addCurrent(c, ieq)
  }

  endStep(x: Float64Array): void {
    this.v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i = this.junction(this.v).i
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
    t.power = this.i * this.v
  }
}

/**
 * Zener: the forward junction of a 1N4148 that breaks down at `vz`. A few
 * tens of millivolts past it the knee is carrying tens of milliamps (1N4733A
 * territory, Vz ≈ 5.1 V).
 */
class ZenerDevice extends DiodeDevice {
  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    const vz = this.num('vz', 5.1)
    this.vbr = vz >= 1 ? vz : 5.1
  }
}

/** time constant of the eye watching an LED (s) */
const LED_EYE_TIME = 8e-3
/** longer than the pauses of 490 Hz PWM (s) */
const LED_STEADY_TIME = 2.2e-3

export class LedDevice extends DiodeDevice {
  burned = false
  /** current (mA) captured at the moment of burnout, for the issue message */
  burnCurrentMa = 0
  brightness = 0
  private overTime = 0
  private dtLast = 0
  private light = 0
  private steady = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    const color = this.str('color', 'red')
    const vf = LED_VF[color] ?? LED_VF.red
    this.nVt = 2 * VT // n = 2
    this.vbr = Infinity
    // choose Is so that V(10mA) = the color's forward voltage
    this.isat = LED_FULL_CURRENT / (expSafe(vf / this.nVt) - 1)
  }

  beginStep(_time: number, dt: number): void {
    this.dtLast = dt
  }

  endStep(x: Float64Array): void {
    super.endStep(x)
    if (!this.burned) {
      if (this.i > LED_BURN_CURRENT) {
        this.overTime += this.dtLast
        if (this.overTime > LED_BURN_TIME) {
          this.burned = true
          this.burnCurrentMa = this.i * 1000
        }
      } else {
        this.overTime = 0
      }
    }
    // burned LEDs keep conducting but stop emitting light
    const light = this.burned ? 0 : Math.min(Math.max(this.i / LED_FULL_CURRENT, 0), 1)
    // the eye blurs fast switching, so PWM shows as a dimmer LED, not a flicker;
    // light that has held still is simply what it is
    this.steady = Math.abs(light - this.light) < 0.02 ? this.steady + this.dtLast : 0
    this.light = light
    if (this.burned || this.steady > LED_STEADY_TIME) this.brightness = light
    else this.brightness += (light - this.brightness) * Math.min(1, this.dtLast / LED_EYE_TIME)
  }

  issue(): DeviceIssue | null {
    if (!this.burned) return null
    return {
      level: 'error',
      message: `LED ${this.comp.id} burned out (current ${Math.round(this.burnCurrentMa)}mA — add a series resistor)`,
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    super.fillTelemetry(t)
    t.ledBrightness = this.brightness
    t.burned = this.burned
  }
}

/** Ebers-Moll BJT (transport form). Pins: [emitter, base, collector]. */
abstract class BjtDevice extends BaseDevice {
  readonly nonlinear: boolean = true
  private readonly is: number
  private readonly bf: number
  private readonly br: number
  /** 1 / Early voltage; 0 = the collector current ignores vCE */
  private readonly early: number
  /** base leakage current and its thermal voltage; 0 = none */
  private readonly ise: number
  private readonly neVt: number
  /** 4 / knee current; 0 = the gain never drops */
  private readonly knee: number
  private vbeLast = 0
  private vbcLast = 0
  private iC = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[], private readonly sgn: 1 | -1) {
    super(comp, entry, nodes)
    const name = this.str('model', '')
    const m = modelOf(BJT_MODELS, name)
    this.is = m.is
    this.br = m.br
    this.bf = name === 'custom' ? Math.max(this.num('gain', m.bf), 1) : m.bf
    const va = name === 'custom' ? this.num('early', 0) : 0
    this.early = va > 0 ? 1 / va : 0
    this.ise = m.ise ?? 0
    this.neVt = (m.ne ?? 1.5) * VT
    this.knee = m.ikf ? 4 / m.ikf : 0
  }

  /** Transport current after high injection, and its slope against the ideal one. */
  private injected(f1: number): [number, number] {
    const s = Math.sqrt(1 + Math.max(f1, 0) * this.knee)
    return [(2 * f1) / (1 + s), 1 / s]
  }

  /** Base-width modulation factor and its slope, for the reverse voltage across B-C. */
  private widthFactor(u2: number): [number, number] {
    return u2 < 0 ? [1 - u2 * this.early, -this.early] : [1, 0]
  }

  stamp(ctx: StampContext, x: Float64Array): void {
    const nE = this.nodes[0]
    const nB = this.nodes[1]
    const nC = this.nodes[2]
    const s = this.sgn
    const vE = vAt(x, nE)
    const vB = vAt(x, nB)
    const vC = vAt(x, nC)

    // effective (npn-oriented) junction voltages, with step limiting
    const u1 = pnLimit(s * (vB - vE), this.vbeLast)
    const u2 = pnLimit(s * (vB - vC), this.vbcLast)
    this.vbeLast = u1
    this.vbcLast = u2

    const IS = this.is
    const BF = this.bf
    const BR = this.br
    const e1 = u1 / VT
    const e2 = u2 / VT
    const f1 = IS * (expSafe(e1) - 1)
    const f2 = IS * (expSafe(e2) - 1)
    const g1 = (IS * expSafeDeriv(e1)) / VT + 1e-12
    const g2 = (IS * expSafeDeriv(e2)) / VT + 1e-12

    const kr = 1 + 1 / BR
    // npn-oriented terminal currents (into the terminal)
    const [w, dw] = this.widthFactor(u2)
    const [ft, dft] = this.injected(f1)
    const eL = u1 / this.neVt
    const IC0 = ft * w - f2 * kr
    const IB0 = f1 / BF + f2 / BR + this.ise * (expSafe(eL) - 1)
    // partials wrt the effective junction voltages
    const dIC1 = g1 * dft * w
    const dIC2 = ft * dw - g2 * kr
    const dIB1 = g1 / BF + (this.ise * expSafeDeriv(eL)) / this.neVt
    const dIB2 = g2 / BR

    // Matrix entries are independent of the npn/pnp sign (it cancels through
    // the chain rule); only the RHS constants carry the sign.
    // row C: iC = dIC1·(vB−vE) + dIC2·(vB−vC) + cC
    ctx.addElement(nC, nB, dIC1 + dIC2)
    ctx.addElement(nC, nE, -dIC1)
    ctx.addElement(nC, nC, -dIC2)
    const cC = s * (IC0 - dIC1 * u1 - dIC2 * u2)
    ctx.addCurrent(nC, -cC)
    // row B
    ctx.addElement(nB, nB, dIB1 + dIB2)
    ctx.addElement(nB, nE, -dIB1)
    ctx.addElement(nB, nC, -dIB2)
    const cB = s * (IB0 - dIB1 * u1 - dIB2 * u2)
    ctx.addCurrent(nB, -cB)
    // row E = −(row C + row B)
    ctx.addElement(nE, nB, -(dIC1 + dIC2 + dIB1 + dIB2))
    ctx.addElement(nE, nE, dIC1 + dIB1)
    ctx.addElement(nE, nC, dIC2 + dIB2)
    ctx.addCurrent(nE, cC + cB)
  }

  endStep(x: Float64Array): void {
    const s = this.sgn
    const vE = vAt(x, this.nodes[0])
    const vB = vAt(x, this.nodes[1])
    const vC = vAt(x, this.nodes[2])
    const f1 = this.is * (expSafe((s * (vB - vE)) / VT) - 1)
    const f2 = this.is * (expSafe((s * (vB - vC)) / VT) - 1)
    this.iC = s * (this.injected(f1)[0] * this.widthFactor(s * (vB - vC))[0] - f2 * (1 + 1 / this.br))
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.iC
  }
}

class NpnDevice extends BjtDevice {
  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes, 1)
  }
}

class PnpDevice extends BjtDevice {
  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes, -1)
  }
}

/**
 * Square-law MOSFET (SPICE level 1 with channel-length modulation). Pins:
 * [source, gate, drain]. A P-channel part is the same device with every
 * voltage and current mirrored (sgn = -1); the conductances do not change.
 *
 * The model is always evaluated in the FIXED source/gate/drain orientation;
 * reverse conduction (vds < 0) uses the device symmetry
 * id(vgs, vds) = −id(vgd, −vds) with the chain-ruled Jacobian. Re-deciding a
 * source/drain node swap every NR iteration while sharing the vgs/vds
 * limiting state across orientations made the limiter reference voltages of
 * the opposite node pair, producing a stable 2-cycle that never converged
 * (drains solved to hundreds of negative volts). Likewise, λ keeps the
 * saturation gds = λ·id instead of a hard 1e-9 floor, so the linearized
 * drain row keeps a realistic output conductance and the linear solve cannot
 * fling the drain arbitrarily far from the operating point.
 */
abstract class MosfetDevice extends BaseDevice {
  readonly nonlinear: boolean = true
  private readonly k: number
  private readonly vth: number
  private readonly lambda: number
  private vgsLast = 0
  private vdsLast = 0
  private iD = 0

  constructor(
    comp: ComponentInstance,
    entry: CatalogEntry,
    nodes: number[],
    protected readonly sgn: 1 | -1,
    models: Record<string, MosfetModel> = MOSFET_MODELS,
  ) {
    super(comp, entry, nodes)
    const name = this.str('model', '')
    const m = modelOf(models, name)
    this.k = name === 'custom' ? this.num('transconductance', m.k) : m.k
    this.lambda = name === 'custom' ? this.num('lambda', m.lambda) : m.lambda
    this.vth = name === 'custom' ? this.num('threshold', m.vth) : m.vth
  }

  /** Drain current of the symmetric square-law model (telemetry/bookkeeping). */
  private drainCurrent(vgs: number, vds: number): number {
    const reverse = vds < 0
    const fVgs = reverse ? vgs - vds : vgs // gate-to-(effective source)
    const fVds = reverse ? -vds : vds
    const vov = fVgs - this.vth
    let id = 0
    if (vov > 0) {
      const cl = 1 + this.lambda * fVds
      id =
        fVds < vov
          ? this.k * (vov - 0.5 * fVds) * fVds * cl
          : 0.5 * this.k * vov * vov * cl
    }
    return reverse ? -id : id
  }

  stamp(ctx: StampContext, x: Float64Array): void {
    const nS = this.nodes[0]
    const nG = this.nodes[1]
    const nD = this.nodes[2]

    // step-limit the junction voltages in the fixed orientation, so the
    // limiter state always refers to the same node pair
    const vgs = pnLimit(this.sgn * (vAt(x, nG) - vAt(x, nS)), this.vgsLast, 1.0)
    const vds = pnLimit(this.sgn * (vAt(x, nD) - vAt(x, nS)), this.vdsLast, 1.0)
    this.vgsLast = vgs
    this.vdsLast = vds

    // evaluate the square law in the forward frame (effective source = the
    // lower of S/D), then map id and its derivatives back via the chain rule
    const reverse = vds < 0
    const fVgs = reverse ? vgs - vds : vgs
    const fVds = reverse ? -vds : vds

    const K = this.k
    const lambda = this.lambda
    const vov = fVgs - this.vth
    let fId = 0
    let fGm = 0
    let fGds = 0
    if (vov > 0) {
      const cl = 1 + lambda * fVds
      if (fVds < vov) {
        // triode (λ factor applied here too, so id is continuous at vds = vov)
        fId = K * (vov - 0.5 * fVds) * fVds * cl
        fGm = K * fVds * cl
        fGds = K * (vov - fVds) * cl + K * (vov - 0.5 * fVds) * fVds * lambda
      } else {
        // saturation with channel-length modulation: gds = λ·id > 0
        fId = 0.5 * K * vov * vov * cl
        fGm = K * vov * cl
        fGds = 0.5 * K * vov * vov * lambda
      }
    }

    // iD(vgs, vds) and its partials in the fixed frame:
    //   forward:  ∂iD/∂vgs = gm,   ∂iD/∂vds = gds
    //   reverse:  ∂iD/∂vgs = −gm,  ∂iD/∂vds = gm + gds
    const id = reverse ? -fId : fId
    const dIdVgs = reverse ? -fGm : fGm
    const dIdVds = (reverse ? fGm + fGds : fGds) + 1e-9

    // iD ≈ dIdVgs·(vG−vS) + dIdVds·(vD−vS) + c
    ctx.addElement(nD, nG, dIdVgs)
    ctx.addElement(nD, nD, dIdVds)
    ctx.addElement(nD, nS, -(dIdVgs + dIdVds))
    const c = this.sgn * (id - dIdVgs * vgs - dIdVds * vds)
    ctx.addCurrent(nD, -c)
    ctx.addElement(nS, nG, -dIdVgs)
    ctx.addElement(nS, nD, -dIdVds)
    ctx.addElement(nS, nS, dIdVgs + dIdVds)
    ctx.addCurrent(nS, c)
  }

  endStep(x: Float64Array): void {
    const vs = vAt(x, this.nodes[0])
    const vg = vAt(x, this.nodes[1])
    const vd = vAt(x, this.nodes[2])
    this.iD = this.sgn * this.drainCurrent(this.sgn * (vg - vs), this.sgn * (vd - vs))
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.iD
  }
}

class NmosDevice extends MosfetDevice {
  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes, 1)
  }
}

class PmosDevice extends MosfetDevice {
  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes, -1)
  }
}

/** Saturation current of a JFET's gate junctions (A). */
const GATE_ISAT = 1e-14

/**
 * Junction FET: the square-law channel of the MOSFET, pinched off by a gate
 * that is a real diode to either end of it. Pins: [drain, source, gate].
 */
abstract class JfetDevice extends MosfetDevice {
  private readonly gateLast = [0, 0]

  constructor(comp: ComponentInstance, entry: CatalogEntry, [d, s, g]: number[], sgn: 1 | -1) {
    super(comp, entry, [s, g, d], sgn, JFET_MODELS)
  }

  stamp(ctx: StampContext, x: Float64Array): void {
    super.stamp(ctx, x)
    const [nS, nG, nD] = this.nodes
    ;[nS, nD].forEach((end, k) => {
      const v = pnLimit(this.sgn * (vAt(x, nG) - vAt(x, end)), this.gateLast[k])
      this.gateLast[k] = v
      const g = (GATE_ISAT * expSafeDeriv(v / VT)) / VT + 1e-12
      const ieq = this.sgn * (GATE_ISAT * (expSafe(v / VT) - 1) - g * v)
      ctx.addConductance(nG, end, g)
      ctx.addCurrent(nG, -ieq)
      ctx.addCurrent(end, ieq)
    })
  }
}

class NjfetDevice extends JfetDevice {
  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes, 1)
  }
}

class PjfetDevice extends JfetDevice {
  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes, -1)
  }
}

// --------------------------------------------------------------- switches

class PushbuttonDevice extends BaseDevice {
  private pressed: boolean

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.pressed = this.bool('pressed', false)
  }

  stamp(ctx: StampContext): void {
    // pins [A1, A2, B1, B2]; A1/A2 and B1/B2 are netlist-bridged, so a single
    // conductance between the A side and the B side models the contact.
    ctx.addConductance(this.nodes[0], this.nodes[2], this.pressed ? G_ON : G_OFF)
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'pressed') this.pressed = asBool(value, this.pressed)
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.pressed = this.pressed
  }
}

class SlideSwitchDevice extends BaseDevice {
  private state: string

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.state = this.str('state', 'a')
  }

  stamp(ctx: StampContext): void {
    // pins [a, common, b]
    ctx.addConductance(this.nodes[1], this.nodes[0], this.state === 'a' ? G_ON : G_OFF)
    ctx.addConductance(this.nodes[1], this.nodes[2], this.state === 'b' ? G_ON : G_OFF)
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'state') this.state = asString(value, this.state)
  }
}

class DipSwitch8Device extends BaseDevice {
  private on: string

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.on = this.str('on', '00000000')
  }

  stamp(ctx: StampContext): void {
    // pins: 1A..8A = indices 0..7, 8B..1B = indices 8..15 → nB = 15 − nA
    for (let i = 0; i < 8; i++) {
      const closed = this.on.charAt(i) === '1'
      ctx.addConductance(this.nodes[i], this.nodes[15 - i], closed ? G_ON : G_OFF)
    }
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'on') this.on = asString(value, this.on)
  }
}

/** The input panel of a digital trainer: each terminal is 5 V or 0 V against GND. */
class LogicSwitchesDevice extends BaseDevice {
  private readonly count = switchLabels(this.comp.params).length
  private on = this.str('on', '')

  stamp(ctx: StampContext): void {
    for (let i = 0; i < this.count; i++)
      ctx.addNorton(this.nodes[i + 1], this.nodes[0], this.on.charAt(i) === '1' ? 5 : 0, 100)
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'on') this.on = asString(value, this.on)
  }
}

// --------------------------------------------------------------- displays

const SEGMENT_NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'] as const
const SEGMENT_LIT_CURRENT = 1e-3

/** Common-cathode 7-segment display: 8 LED junctions (a-g + dp) to COM. */
class SevenSegmentDevice extends BaseDevice {
  readonly nonlinear: boolean = true
  private readonly isat: number
  private readonly nVt = 2 * VT
  private readonly segNodes: Int32Array
  private readonly comNode: number
  private readonly vLast = new Float64Array(8)
  private readonly segI = new Float64Array(8)

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    // ~2.0V forward at 10mA per segment junction
    this.isat = LED_FULL_CURRENT / (expSafe(2.0 / this.nVt) - 1)
    this.segNodes = new Int32Array(8)
    for (let i = 0; i < SEGMENT_NAMES.length; i++) {
      const seg = SEGMENT_NAMES[i]
      const pinName = seg === 'dp' ? 'DP' : seg.toUpperCase()
      const pinIdx = entry.pins.indexOf(pinName)
      this.segNodes[i] = pinIdx >= 0 && pinIdx < nodes.length ? nodes[pinIdx] : -1
    }
    const comIdx = entry.pins.indexOf('COM1')
    this.comNode = comIdx >= 0 && comIdx < nodes.length ? nodes[comIdx] : -1
  }

  stamp(ctx: StampContext, x: Float64Array): void {
    const com = this.comNode
    const vCom = vAt(x, com)
    for (let i = 0; i < 8; i++) {
      const a = this.segNodes[i]
      const vd = pnLimit(vAt(x, a) - vCom, this.vLast[i])
      this.vLast[i] = vd
      const u = vd / this.nVt
      const id = this.isat * (expSafe(u) - 1)
      const gd = (this.isat * expSafeDeriv(u)) / this.nVt + 1e-12
      ctx.addConductance(a, com, gd)
      const ieq = id - gd * vd
      ctx.addCurrent(a, -ieq)
      ctx.addCurrent(com, ieq)
    }
  }

  endStep(x: Float64Array): void {
    const vCom = vAt(x, this.comNode)
    for (let i = 0; i < 8; i++) {
      const vd = vAt(x, this.segNodes[i]) - vCom
      this.segI[i] = this.isat * (expSafe(vd / this.nVt) - 1)
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    const segments: Record<string, boolean> = {}
    for (let i = 0; i < SEGMENT_NAMES.length; i++) {
      segments[SEGMENT_NAMES[i]] = this.segI[i] > SEGMENT_LIT_CURRENT
    }
    t.segments = segments
  }
}

class BuzzerDevice extends BaseDevice {
  private readonly r = clampResistance(this.num('resistance', 300))
  private sounding = false
  private i = 0

  stamp(ctx: StampContext): void {
    ctx.addConductance(this.nodes[0], this.nodes[1], 1 / this.r)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i = v / this.r
    this.sounding = Math.abs(v) > 1
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
    t.sounding = this.sounding
  }
}

// ---------------------------------------------------------------- sources

export class PowerSupplyDevice extends BaseDevice {
  private readonly rout = clampResistance(this.num('resistance', 0.01))
  private voltage: number
  /** branch current flowing out of the '+' terminal into the circuit (A) */
  current = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.voltage = this.num('voltage', 5)
  }

  stamp(ctx: StampContext): void {
    ctx.addNorton(this.nodes[0], this.nodes[1], this.voltage, this.rout)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.current = (this.voltage - v) / this.rout
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'voltage') this.voltage = asNumber(value, this.voltage)
  }

  issue(): DeviceIssue | null {
    if (Math.abs(this.current) <= 2) return null
    return {
      level: 'warning',
      message: `supply ${this.comp.id} current > 2A (possible short circuit)`,
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.current
    const v = this.voltage - this.current * this.rout
    t.power = this.current * v
  }
}

class FunctionGeneratorDevice extends BaseDevice {
  private readonly rout = clampResistance(this.num('resistance', 50))
  private waveform: string
  private frequency: number
  private amplitude: number
  private offset: number
  private vNow: number
  private i = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.waveform = this.str('waveform', 'square')
    this.frequency = Math.max(this.num('frequency', 1), 0)
    this.amplitude = this.num('amplitude', 2.5)
    this.offset = this.num('offset', 2.5)
    this.vNow = this.offset
  }

  beginStep(time: number, dt: number): void {
    // the solve produces the end-of-step solution → evaluate at t + dt
    const t = time + dt
    const phase = this.frequency * t
    const p = phase - Math.floor(phase)
    let w: number
    switch (this.waveform) {
      case 'sine':
        w = Math.sin(2 * Math.PI * p)
        break
      case 'triangle':
        w = p < 0.25 ? 4 * p : p < 0.75 ? 2 - 4 * p : 4 * p - 4
        break
      case 'square':
      default:
        w = p < 0.5 ? 1 : -1
        break
    }
    this.vNow = this.offset + this.amplitude * w
  }

  stamp(ctx: StampContext): void {
    ctx.addNorton(this.nodes[0], this.nodes[1], this.vNow, this.rout)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i = (this.vNow - v) / this.rout
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    switch (key) {
      case 'waveform':
        this.waveform = asString(value, this.waveform)
        break
      case 'frequency':
        this.frequency = Math.max(asNumber(value, this.frequency), 0)
        break
      case 'amplitude':
        this.amplitude = asNumber(value, this.amplitude)
        break
      case 'offset':
        this.offset = asNumber(value, this.offset)
        break
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

// --------------------------------------------------------------- modules

function stampDiode(
  ctx: StampContext,
  x: Float64Array,
  anode: number,
  cathode: number,
  isat: number,
  nVt: number,
  vLast: number,
): number {
  const vd = pnLimit(vAt(x, anode) - vAt(x, cathode), vLast)
  const u = vd / nVt
  const id = isat * (expSafe(u) - 1)
  const gd = (isat * expSafeDeriv(u)) / nVt + 1e-12
  ctx.addConductance(anode, cathode, gd)
  const ieq = id - gd * vd
  ctx.addCurrent(anode, -ieq)
  ctx.addCurrent(cathode, ieq)
  return vd
}

/** Common-cathode RGB LED. Pins: [R, G, B, cathode]. */
class RgbLedDevice extends BaseDevice {
  readonly nonlinear = true
  private readonly nVt = 2 * VT
  private readonly isat: [number, number, number]
  private readonly vLast = [0, 0, 0]
  private readonly chanI = [0, 0, 0]
  private readonly bright = [0, 0, 0]

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    const vfs = [LED_VF.red, LED_VF.green, LED_VF.blue]
    this.isat = vfs.map((vf) => LED_FULL_CURRENT / (expSafe(vf / this.nVt) - 1)) as [
      number,
      number,
      number,
    ]
  }

  stamp(ctx: StampContext, x: Float64Array): void {
    const c = this.nodes[3]
    for (let i = 0; i < 3; i++) {
      this.vLast[i] = stampDiode(ctx, x, this.nodes[i], c, this.isat[i], this.nVt, this.vLast[i])
    }
  }

  endStep(x: Float64Array): void {
    const vc = vAt(x, this.nodes[3])
    for (let i = 0; i < 3; i++) {
      const v = vAt(x, this.nodes[i]) - vc
      const iD = this.isat[i] * (expSafe(v / this.nVt) - 1)
      this.chanI[i] = iD
      this.bright[i] = Math.min(Math.max(iD / LED_FULL_CURRENT, 0), 1)
    }
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.chanI[0] + this.chanI[1] + this.chanI[2]
    t.rgb = { r: this.bright[0], g: this.bright[1], b: this.bright[2] }
    t.ledBrightness = Math.max(this.bright[0], this.bright[1], this.bright[2])
  }
}

/**
 * 5 V sugar-cube relay. Pins: [coilA, coilB, COM, NO, NC].
 * Coil 70 Ω. Pull-in 40 mA, dropout 15 mA (hysteresis). Energized closes
 * COM–NO; released closes COM–NC.
 */
class RelayDevice extends BaseDevice {
  private readonly rCoil = clampResistance(this.num('coilResistance', 70))
  private readonly pullIn = this.num('pullIn', 40) / 1000
  private readonly dropOut = this.num('dropOut', 15) / 1000
  private energized = false
  private iCoil = 0

  stamp(ctx: StampContext): void {
    ctx.addConductance(this.nodes[0], this.nodes[1], 1 / this.rCoil)
    if (this.energized) ctx.addConductance(this.nodes[2], this.nodes[3], G_ON)
    else ctx.addConductance(this.nodes[2], this.nodes[4], G_ON)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.iCoil = v / this.rCoil
    const a = Math.abs(this.iCoil)
    if (!this.energized && a > this.pullIn) this.energized = true
    else if (this.energized && a < this.dropOut) this.energized = false
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.iCoil
    t.outputs = { coil: this.energized }
  }
}

/**
 * Small PMDC motor. Pins: [p1, p2].
 * v = i·R + Ke·ω, torque = Ke·i, J·dω/dt = torque − b·ω.
 */
class DcMotorDevice extends BaseDevice {
  private readonly r = clampResistance(this.num('resistance', 5.6))
  private readonly ke = this.num('ke', 0.02)
  private static readonly J = 2e-6
  private static readonly B = 1e-5
  private omega = 0
  private i = 0

  beginStep(_time: number, dt: number): void {
    const torque = this.ke * this.i
    const domega = (torque - DcMotorDevice.B * this.omega) / DcMotorDevice.J
    this.omega += domega * dt
  }

  stamp(ctx: StampContext): void {
    ctx.addNorton(this.nodes[0], this.nodes[1], this.ke * this.omega, this.r)
  }

  endStep(x: Float64Array): void {
    const v = vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])
    this.i = (v - this.ke * this.omega) / this.r
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
    t.speed = this.omega
  }
}

/**
 * Hobby servo (SG90-style). Pins: [vcc, gnd, sig].
 * Decodes a 50 Hz pulse: 0.544 ms → 0°, 1.472 ms → 90°, 2.4 ms → 180°.
 * Signal pin is a high-Z input. Draws ~8 mA from VCC while powered.
 */
/** Pulse lengths of 0° and 180° (µs): what an SG90 follows and the Arduino Servo library sends. */
const SERVO_US = [544, 2400]

class ServoDevice extends BaseDevice {
  private angle = 90
  private highUs = 0
  private frameUs = 0
  private sigHigh = false
  private powered = false

  beginStep(_time: number, dt: number): void {
    const dus = dt * 1e6
    this.frameUs += dus
    if (this.sigHigh) this.highUs += dus
    const gap = this.frameUs - this.highUs
    if (!this.sigHigh && this.highUs > 400 && gap > 3000) {
      const t = (this.highUs - SERVO_US[0]) / (SERVO_US[1] - SERVO_US[0])
      this.angle = Math.min(180, Math.max(0, t * 180))
      this.highUs = 0
      this.frameUs = 0
    } else if (this.frameUs > 30000) {
      this.highUs = 0
      this.frameUs = 0
    }
  }

  stamp(ctx: StampContext): void {
    ctx.addConductance(this.nodes[2], this.nodes[1], 1 / 100000)
    if (this.powered) ctx.addConductance(this.nodes[0], this.nodes[1], 1 / 625)
  }

  endStep(x: Float64Array): void {
    const vg = vAt(x, this.nodes[1])
    const vcc = vAt(x, this.nodes[0]) - vg
    this.powered = vcc > 4
    const vs = vAt(x, this.nodes[2]) - vg
    this.sigHigh = this.powered && vs > 0.5 * vcc
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.angle = this.angle
  }
}

/** 10 kΩ NTC, Beta = 3950. `temperature` is °C (runtime). Pins: [p1, p2]. */
class NtcDevice extends BaseDevice {
  private static readonly R25 = 10000
  private static readonly BETA = 3950
  private tempC = 25
  private g = 1 / 10000
  private i = 0

  constructor(comp: ComponentInstance, entry: CatalogEntry, nodes: number[]) {
    super(comp, entry, nodes)
    this.setTemp(this.num('temperature', 25))
  }

  private setTemp(c: number): void {
    this.tempC = Math.min(Math.max(c, -40), 150)
    const tk = this.tempC + 273.15
    const r = NtcDevice.R25 * Math.exp(NtcDevice.BETA * (1 / tk - 1 / 298.15))
    this.g = 1 / clampResistance(r)
  }

  stamp(ctx: StampContext): void {
    ctx.addConductance(this.nodes[0], this.nodes[1], this.g)
  }

  endStep(x: Float64Array): void {
    this.i = (vAt(x, this.nodes[0]) - vAt(x, this.nodes[1])) * this.g
  }

  setRuntimeParam(key: string, value: ParamValue): void {
    if (key === 'temperature') this.setTemp(asNumber(value, this.tempC))
  }

  fillTelemetry(t: ComponentTelemetry): void {
    t.current = this.i
  }
}

// ---------------------------------------------------------------- factory

// -------------------------------------------------------------- registry

registerDevice('resistor', ResistorDevice)
// at rest a crystal is only the feedback path between the two clock pins
registerDevice('crystal', ResistorDevice)
registerDevice('capacitor', CapacitorDevice)
registerDevice('inductor', InductorDevice)
registerDevice('potentiometer', PotentiometerDevice)
registerDevice('photoresistor', PhotoresistorDevice)
registerDevice('diode', DiodeDevice)
registerDevice('zener', ZenerDevice)
registerDevice('led', LedDevice)
registerDevice('npn', NpnDevice)
registerDevice('pnp', PnpDevice)
registerDevice('nmos', NmosDevice)
registerDevice('pmos', PmosDevice)
registerDevice('njfet', NjfetDevice)
registerDevice('pjfet', PjfetDevice)
registerDevice('pushbutton', PushbuttonDevice)
registerDevice('slide_switch', SlideSwitchDevice)
registerDevice('dip_switch_8', DipSwitch8Device)
registerDevice('logic_switches', LogicSwitchesDevice)
registerDevice('seven_segment', SevenSegmentDevice)
registerDevice('buzzer', BuzzerDevice)
registerDevice('power_supply', PowerSupplyDevice)
registerDevice('function_generator', FunctionGeneratorDevice)
registerDevice('rgb_led', RgbLedDevice)
registerDevice('relay', RelayDevice)
registerDevice('dc_motor', DcMotorDevice)
registerDevice('servo', ServoDevice)
registerDevice('ntc', NtcDevice)
