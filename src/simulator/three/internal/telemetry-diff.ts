/**
 * Decides whether a component LOOKS different between two telemetry samples.
 *
 * The engine emits fresh numbers every frame, but most of them (node voltages,
 * branch currents, power) never reach a mesh. Skipping the parts whose visible
 * state is unchanged keeps a running circuit from redrawing for nothing.
 */
import type { ComponentTelemetry } from '../../model/types'

/** Electrical readouts for the panels; no mesh reads these. */
const NOT_VISUAL = new Set(['pinVoltages', 'current', 'power', 'serial', 'sketchLine', 'registers'])
/** Below this, a brightness or angle step is not visible. */
const EPS = 1 / 128

function same(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < EPS
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  const ra = a as Record<string, unknown>
  const rb = b as Record<string, unknown>
  for (const k in ra) if (!same(ra[k], rb[k])) return false
  for (const k in rb) if (!(k in ra)) return false
  return true
}

/** True while the part animates on its own (a turning shaft, a buzzing disc). */
function animates(t: ComponentTelemetry): boolean {
  return t.sounding === true || Math.abs(t.speed ?? 0) > 0.01
}

export function looksSame(
  a: ComponentTelemetry | null | undefined,
  b: ComponentTelemetry | null | undefined,
): boolean {
  if (!a || !b) return !a && !b
  if (animates(b)) return false
  const ra = a as unknown as Record<string, unknown>
  const rb = b as unknown as Record<string, unknown>
  for (const k in rb) if (!NOT_VISUAL.has(k) && !same(ra[k], rb[k])) return false
  for (const k in ra) if (!NOT_VISUAL.has(k) && !(k in rb)) return false
  return true
}
