/**
 * A whole circuit inside a link: the layout JSON, deflated, in the URL hash.
 * The hash never leaves the browser, so no server sees or stores the circuit.
 *
 *   const url = `${SIMULATOR}/#circuit=${await encodeLayout(layout)}`
 */
import type { CircuitLayout } from '../model/types'

export const SHARE_KEY = 'circuit'
/** A link that unpacks to more than this is not a circuit. */
const MAX_JSON = 2_000_000

async function pipe(bytes: Uint8Array, through: GenericTransformStream, limit = Infinity): Promise<Uint8Array> {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(through as ReadableWritablePair<Uint8Array, Uint8Array>).getReader()
  const parts: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) {
      await reader.cancel()
      throw new Error('circuit link is too large')
    }
    parts.push(value)
  }
  const out = new Uint8Array(size)
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}

export async function encodeLayout(layout: CircuitLayout): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(layout))
  const packed = await pipe(json, new CompressionStream('deflate-raw'))
  let text = ''
  for (const b of packed) text += String.fromCharCode(b)
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** The parsed JSON, NOT yet validated. Throws on a damaged link. */
export async function decodeLayout(code: string): Promise<unknown> {
  const text = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = Uint8Array.from(text, (ch) => ch.charCodeAt(0))
  const json = await pipe(bytes, new DecompressionStream('deflate-raw'), MAX_JSON)
  return JSON.parse(new TextDecoder().decode(json))
}

/** The packed circuit in a URL hash, or null. */
export function sharedCircuit(hash: string): string | null {
  return new URLSearchParams(hash.replace(/^#/, '')).get(SHARE_KEY)
}
