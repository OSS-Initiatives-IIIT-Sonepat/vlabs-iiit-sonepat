/**
 * Mixed-signal bridge between the analog MNA solver and behavioral IC models.
 * do not modify without coordinating with the integrator.
 *
 * How chips work in the engine loop (see src/sim/engine.ts):
 *  1. Each sim step, BEFORE the analog solve, every chip's step() runs.
 *  2. step() reads its pin node voltages from the PREVIOUS solution
 *     (ctx.readPin) and updates internal state (edge detection, timers...).
 *  3. step() declares output drives via ctx.drivePin(pin, {v, rout}).
 *     The engine stamps each drive as a Norton equivalent (G = 1/rout,
 *     I = v/rout into the pin's net). drivePin(pin, null) releases the pin
 *     (high-impedance — used for open-drain outputs like the 555 DISCH).
 *  4. The analog solve then runs with those stamps.
 *
 * Conventions:
 *  - Logic threshold: input is HIGH when v > 0.5·VDD of the chip.
 *  - Push-pull outputs: rout = 50Ω, v = VDD (high) or 0 (low).
 *  - Open-drain conducting: {v: 0, rout: 25}.
 *  - A chip whose supply pin reads < 2V is unpowered: release all outputs.
 */

import type { ComponentInstance, ComponentTelemetry, ParamValue } from '../model/types'
import type { DeviceIssue } from './device-api'

export interface PinDrive {
  /** Thevenin voltage of the driver */
  v: number
  /** Thevenin output resistance (Ω), must be > 0 */
  rout: number
  /** The pin `v` is measured from; without it, the circuit's 0 V. */
  from?: string
}

export interface ChipStepCtx {
  /** simulation time (s) at the start of this step */
  time: number
  /** step size (s) */
  dt: number
  /** node voltage of a pin from the previous solve; NaN if the pin is unconnected */
  readPin(pin: string): number
  /** declare/refresh this pin's output drive for the coming solve; null = release */
  drivePin(pin: string, drive: PinDrive | null): void
}

export interface ChipVisual {
  /** 0..1 onboard indicator brightness (PWM duty, not the chopped pin) */
  ledBrightness?: number
}

export interface ChipInstance {
  comp: ComponentInstance
  step(ctx: ChipStepCtx): void
  /** optional: logic-state info for telemetry/visualization (pin → high?) */
  outputs?(): Record<string, boolean>
  /** optional: smooth visual state that should not alias with pin chopping */
  visual?(): ChipVisual
  /** optional: anything else the panels and the 3D part show */
  fillTelemetry?(t: ComponentTelemetry): void
  /** optional: a setting changed while the circuit runs */
  setRuntimeParam?(key: string, value: ParamValue): void
  /** optional: a problem the user should hear about, reported once per message */
  issue?(): DeviceIssue | null
}

export type ChipFactory = (comp: ComponentInstance) => ChipInstance

const registry = new Map<string, ChipFactory>()

export function registerChip(model: string, factory: ChipFactory): void {
  registry.set(model, factory)
}

export function createChip(model: string, comp: ComponentInstance): ChipInstance | null {
  const f = registry.get(model)
  return f ? f(comp) : null
}

export function registeredChips(): string[] {
  return [...registry.keys()]
}

// --------------------------------------------------------------- helpers

export const PUSH_PULL_ROUT = 50
export const OPEN_DRAIN_ROUT = 25
export const MIN_SUPPLY = 2

/** Supply voltage of the chip as seen on its VCC/VDD pin (0 if unconnected). */
export function supplyOf(ctx: ChipStepCtx, vccPin: string): number {
  const v = ctx.readPin(vccPin)
  return Number.isNaN(v) ? 0 : v
}

/** Read a pin as a logic level against the given supply. NaN/floating reads as low. */
export function readLogic(ctx: ChipStepCtx, pin: string, vdd: number): boolean {
  const v = ctx.readPin(pin)
  if (Number.isNaN(v)) return false
  return v > 0.5 * vdd
}

/** Drive a pin push-pull high/low against the given supply. */
export function driveLogic(ctx: ChipStepCtx, pin: string, high: boolean, vdd: number): void {
  ctx.drivePin(pin, { v: high ? vdd : 0, rout: PUSH_PULL_ROUT })
}
