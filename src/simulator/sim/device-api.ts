/**
 * What an analog part has to provide, and how the engine finds it.
 *
 * A part is a class (usually on BaseDevice) registered under the `sim.model`
 * name its catalog entry uses. The engine and the solver never name a part.
 */

import type { ComponentInstance, ComponentTelemetry, ParamValue } from '../model/types'
import type { CatalogEntry } from '../model/catalog'
import { paramOf } from '../model/catalog'
import type { StampContext } from './mna'

/** Thermal voltage kT/q at room temperature (V). */
export const VT = 0.025852
/** Closed-switch conductance (S). */
export const G_ON = 20
/** Open-switch conductance (S). */
export const G_OFF = 1e-9
const EXP_CAP = 80
const EXP_CAP_E = Math.exp(EXP_CAP)

/** exp() with a linear continuation above EXP_CAP, so it never overflows. */
export function expSafe(u: number): number {
  return u <= EXP_CAP ? Math.exp(u) : EXP_CAP_E * (1 + (u - EXP_CAP))
}
/** d/du of expSafe. */
export function expSafeDeriv(u: number): number {
  return u <= EXP_CAP ? Math.exp(u) : EXP_CAP_E
}

export function vAt(x: Float64Array, node: number): number {
  return node >= 0 ? x[node] : 0
}

export function clampResistance(r: number): number {
  if (!Number.isFinite(r)) return 1000
  return Math.min(Math.max(r, 1e-3), 1e12)
}

export function asNumber(v: ParamValue | undefined, fallback: number): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : fallback
  if (typeof v === 'string') {
    const n = parseFloat(v)
    return Number.isFinite(n) ? n : fallback
  }
  if (typeof v === 'boolean') return v ? 1 : 0
  return fallback
}

export function asString(v: ParamValue | undefined, fallback: string): string {
  return typeof v === 'string' ? v : fallback
}

export function asBool(v: ParamValue | undefined, fallback: boolean): boolean {
  if (typeof v === 'boolean') return v
  if (typeof v === 'number') return v !== 0
  if (typeof v === 'string') return v === 'true' || v === '1' || v === 'on'
  return fallback
}

// ------------------------------------------------------------- interface

export interface AnalogDevice {
  readonly comp: ComponentInstance
  /** true → the engine runs the Newton-Raphson loop */
  readonly nonlinear: boolean
  beginStep(time: number, dt: number): void
  stamp(ctx: StampContext, x: Float64Array): void
  endStep(x: Float64Array): void
  setRuntimeParam(key: string, value: ParamValue): void
  fillTelemetry(t: ComponentTelemetry): void
  /** A problem the user should hear about (burned out, overloaded…), or null. */
  issue?(): DeviceIssue | null
}

export interface DeviceIssue {
  level: 'error' | 'warning'
  message: string
}

export abstract class BaseDevice implements AnalogDevice {
  readonly nonlinear: boolean = false

  constructor(
    readonly comp: ComponentInstance,
    protected readonly entry: CatalogEntry,
    protected readonly nodes: number[],
  ) {}

  protected num(key: string, fallback: number): number {
    return asNumber(paramOf(this.comp.params, this.entry, key), fallback)
  }
  protected str(key: string, fallback: string): string {
    return asString(paramOf(this.comp.params, this.entry, key), fallback)
  }
  protected bool(key: string, fallback: boolean): boolean {
    return asBool(paramOf(this.comp.params, this.entry, key), fallback)
  }

  beginStep(_time: number, _dt: number): void {}
  abstract stamp(ctx: StampContext, x: Float64Array): void
  endStep(_x: Float64Array): void {}
  setRuntimeParam(_key: string, _value: ParamValue): void {}
  fillTelemetry(_t: ComponentTelemetry): void {}
}

// -------------------------------------------------------------- registry

export type DeviceClass = new (
  comp: ComponentInstance,
  entry: CatalogEntry,
  nodes: number[],
) => AnalogDevice

const registry = new Map<string, DeviceClass>()

export function registerDevice(model: string, device: DeviceClass): void {
  registry.set(model, device)
}

/**
 * Build the analog model named `model` (catalog `sim.model`). `nodes` holds
 * the solver node of each catalog pin (-1 = ground). Null for unknown names.
 */
export function createDevice(
  model: string,
  comp: ComponentInstance,
  entry: CatalogEntry,
  nodes: number[],
): AnalogDevice | null {
  const Device = registry.get(model)
  return Device ? new Device(comp, entry, nodes) : null
}
