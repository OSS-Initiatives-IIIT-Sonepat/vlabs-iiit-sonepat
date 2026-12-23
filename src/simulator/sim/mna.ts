/**
 * Nodal-analysis solver (Norton-only stamps) for the simulator.
 *
 * The matrix is a pure conductance matrix: every source is stamped as a
 * Norton equivalent (G += 1/rout, I += v/rout). No group-2 voltage-source
 * rows exist. A gmin leak (1e-9 S) from every node to ground keeps floating
 * nets from making the matrix singular.
 *
 * Nonlinear devices iterate Newton-Raphson around the solve: each iteration
 * the devices restamp their linearized companions at the current candidate
 * solution (with pn-junction voltage-step limiting via `pnLimit`).
 *
 * Linear circuits factor once: `factorIfNeeded()` compares the freshly
 * stamped matrix to the last factored one and reuses the LU decomposition
 * when nothing changed (only forward/back substitution runs per step).
 */

/** Leak conductance from every node to ground (S). */
export const GMIN = 1e-9
/** Maximum Newton-Raphson iterations per solve. */
export const NR_MAX_ITERS = 40
/** Newton-Raphson absolute convergence tolerance (V). */
export const NR_TOL = 1e-6
/** Maximum pn-junction voltage step per NR iteration (V). */
export const PN_MAX_STEP = 0.5

/** Set by pnLimit; tells the Newton loop its candidate is not a solution yet. */
let limited = false

/**
 * SPICE-style junction voltage limiting: a junction voltage may climb by at
 * most maxStep per NR iteration (counted from 0 V when it was reverse biased)
 * so the exponential diode law cannot explode. Falling is always safe.
 * Returns the limited voltage.
 */
export function pnLimit(vNew: number, vOld: number, maxStep: number = PN_MAX_STEP): number {
  const cap = Math.max(vOld, 0) + maxStep
  if (vNew <= cap) return vNew
  limited = true
  return cap
}

/**
 * Stamping interface handed to devices/chips. Node index -1 means ground
 * (the reference): stamps touching ground rows/columns are silently dropped,
 * which is exactly the reduced-MNA behavior.
 */
export interface StampContext {
  readonly nodeCount: number
  /** Raw matrix element: A[row][col] += value (skipped for ground nodes). */
  addElement(row: number, col: number, value: number): void
  /** Two-terminal conductance g between nodes a and b. */
  addConductance(a: number, b: number, g: number): void
  /** Independent current source injecting `current` amps INTO `node`. */
  addCurrent(node: number, current: number): void
  /** Thevenin source {v, rout} between plus and minus, stamped as a Norton. */
  addNorton(plus: number, minus: number, v: number, rout: number): void
}

const SINGULAR_EPS = 1e-13

/** A diagonal pivot smaller than this fraction of its column falls back to dense LU. */
const PIVOT_REL = 1e-3

/**
 * Storage is a dense row-major array, but all work is sparse. A breadboard
 * matrix is mostly zeros (each net touches a handful of parts), so:
 *   - only slots that have ever been stamped are cleared and compared,
 *   - elimination follows a minimum-degree order computed once per stamp
 *     pattern, visiting only entries that can be nonzero.
 * Pivots stay on the diagonal, which nodal matrices allow. When one is too
 * small to trust, that factorization alone uses dense partial pivoting.
 */
export class MnaSystem implements StampContext {
  readonly nodeCount: number

  /** workspace for NR (the "next" candidate solution) */
  readonly scratch: Float64Array

  private readonly a: Float64Array // stamped conductance matrix (row-major)
  private readonly b: Float64Array // stamped RHS current vector
  private readonly lu: Float64Array // LU factors (in place, unit lower diag)
  private readonly luSrc: Float64Array // copy of the matrix that was factored
  private readonly perm: Int32Array // dense fallback: row swaps
  private readonly work: Float64Array // sparse solve: RHS in elimination order
  private hasFactor = false
  private denseFactor = false

  // sticky stamp pattern
  private readonly inPattern: Uint8Array
  private readonly slots: number[] = []
  private plannedSlots = -1

  // elimination plan, all in elimination order
  private readonly order: Int32Array // position → node
  private links: Int32Array[] = [] // links[k]: later positions coupled to k
  private fillSlots: Int32Array = new Int32Array(0) // every LU slot in use
  private slotTo: Int32Array = new Int32Array(0) // slots[i] → its LU slot

  constructor(nodeCount: number) {
    const n = Math.max(0, nodeCount | 0)
    this.nodeCount = n
    this.a = new Float64Array(n * n)
    this.b = new Float64Array(n)
    this.lu = new Float64Array(n * n)
    this.luSrc = new Float64Array(n * n)
    this.perm = new Int32Array(n)
    this.scratch = new Float64Array(n)
    this.work = new Float64Array(n)
    this.order = new Int32Array(n)
    this.inPattern = new Uint8Array(n * n)
    for (let i = 0; i < n; i++) this.touch(i * n + i)
  }

  private touch(slot: number): void {
    if (this.inPattern[slot] === 0) {
      this.inPattern[slot] = 1
      this.slots.push(slot)
    }
  }

  /** Reset matrix and RHS for a fresh stamping pass (gmin on the diagonal). */
  beginStamp(): void {
    const n = this.nodeCount
    const a = this.a
    const slots = this.slots
    for (let i = 0; i < slots.length; i++) a[slots[i]] = 0
    this.b.fill(0)
    for (let i = 0; i < n; i++) a[i * n + i] = GMIN
  }

  addElement(row: number, col: number, value: number): void {
    if (row >= 0 && col >= 0) {
      const slot = row * this.nodeCount + col
      this.touch(slot)
      this.a[slot] += value
    }
  }

  addConductance(a: number, b: number, g: number): void {
    const n = this.nodeCount
    if (a >= 0) this.a[a * n + a] += g
    if (b >= 0) this.a[b * n + b] += g
    if (a >= 0 && b >= 0) {
      const ab = a * n + b
      const ba = b * n + a
      this.touch(ab)
      this.touch(ba)
      this.a[ab] -= g
      this.a[ba] -= g
    }
  }

  addCurrent(node: number, current: number): void {
    if (node >= 0) this.b[node] += current
  }

  addNorton(plus: number, minus: number, v: number, rout: number): void {
    const r = rout > 1e-6 ? rout : 1e-6
    const g = 1 / r
    this.addConductance(plus, minus, g)
    this.addCurrent(plus, v * g)
    this.addCurrent(minus, -v * g)
  }

  /** Minimum-degree elimination order + fill pattern for the current slots. */
  private plan(): void {
    const n = this.nodeCount
    const adj: Set<number>[] = Array.from({ length: n }, () => new Set<number>())
    for (const slot of this.slots) {
      const r = (slot / n) | 0
      const c = slot % n
      if (r !== c) {
        adj[r].add(c)
        adj[c].add(r)
      }
    }
    const position = new Int32Array(n).fill(-1)
    const byNode: number[][] = []
    for (let k = 0; k < n; k++) {
      let best = -1
      for (let i = 0; i < n; i++) {
        if (position[i] < 0 && (best < 0 || adj[i].size < adj[best].size)) best = i
      }
      position[best] = k
      this.order[k] = best
      const near = [...adj[best]]
      byNode.push(near)
      // eliminating a node couples all of its remaining neighbours
      for (const u of near) {
        adj[u].delete(best)
        for (const v of near) if (u !== v) adj[u].add(v)
      }
    }
    const fill: number[] = []
    this.links = byNode.map((near, k) => {
      const list = Int32Array.from(near, (node) => position[node]).sort()
      fill.push(k * n + k)
      for (const j of list) fill.push(k * n + j, j * n + k)
      return list
    })
    this.fillSlots = Int32Array.from(fill)
    this.slotTo = Int32Array.from(
      this.slots,
      (slot) => position[(slot / n) | 0] * n + position[slot % n],
    )
    this.plannedSlots = this.slots.length
  }

  /** Sparse LU on the diagonal; false when a pivot is too weak to trust. */
  private factorSparse(): boolean {
    const n = this.nodeCount
    const { a, lu, slots, slotTo, fillSlots, links } = this
    for (let i = 0; i < fillSlots.length; i++) lu[fillSlots[i]] = 0
    for (let i = 0; i < slots.length; i++) lu[slotTo[i]] = a[slots[i]]
    for (let k = 0; k < n; k++) {
      const list = links[k]
      const len = list.length
      const row = k * n
      const pivot = lu[row + k]
      const mag = Math.abs(pivot)
      if (!(mag > SINGULAR_EPS)) return false
      const inv = 1 / pivot
      for (let p = 0; p < len; p++) {
        const target = list[p] * n
        const below = lu[target + k]
        if (below === 0) continue
        if (mag < PIVOT_REL * Math.abs(below)) return false
        const f = below * inv
        lu[target + k] = f
        for (let q = 0; q < len; q++) lu[target + list[q]] -= f * lu[row + list[q]]
      }
    }
    return true
  }

  /**
   * Factor the stamped matrix unless it is bit-identical to the last factored
   * one (then the old factorization is reused — linear circuits factor once).
   * Returns false if singular.
   */
  factorIfNeeded(): boolean {
    if (this.nodeCount === 0) return true
    const { a, luSrc, slots } = this
    const samePattern = this.plannedSlots === slots.length

    if (this.hasFactor && samePattern) {
      let same = true
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i]
        if (a[s] !== luSrc[s]) {
          same = false
          break
        }
      }
      if (same) return true
    }

    if (!samePattern) this.plan()
    for (let i = 0; i < slots.length; i++) luSrc[slots[i]] = a[slots[i]]
    this.denseFactor = !this.factorSparse()
    this.hasFactor = this.denseFactor ? this.factorDense() : true
    return this.hasFactor
  }

  /** Dense LU with partial pivoting, for matrices the sparse path rejects. */
  private factorDense(): boolean {
    const n = this.nodeCount
    const lu = this.lu
    lu.set(this.a)
    const perm = this.perm

    for (let k = 0; k < n; k++) {
      // partial pivoting: pick the largest |entry| in column k at/below row k
      let p = k
      let max = Math.abs(lu[k * n + k])
      for (let i = k + 1; i < n; i++) {
        const v = Math.abs(lu[i * n + k])
        if (v > max) {
          max = v
          p = i
        }
      }
      if (!(max > SINGULAR_EPS)) return false
      perm[k] = p
      if (p !== k) {
        for (let j = 0; j < n; j++) {
          const t = lu[k * n + j]
          lu[k * n + j] = lu[p * n + j]
          lu[p * n + j] = t
        }
      }
      const pivInv = 1 / lu[k * n + k]
      for (let i = k + 1; i < n; i++) {
        const m = lu[i * n + k] * pivInv
        lu[i * n + k] = m
        if (m !== 0) {
          for (let j = k + 1; j < n; j++) lu[i * n + j] -= m * lu[k * n + j]
        }
      }
    }
    return true
  }

  /** Solve A x = b using the current factorization, writing into `x`. */
  solveInto(x: Float64Array): void {
    const n = this.nodeCount
    if (n === 0 || !this.hasFactor) return
    if (this.denseFactor) {
      this.solveDense(x)
      return
    }
    const { lu, links, order, work, b } = this
    for (let k = 0; k < n; k++) work[k] = b[order[k]]
    for (let k = 0; k < n; k++) {
      const v = work[k]
      if (v === 0) continue
      const list = links[k]
      for (let p = 0; p < list.length; p++) work[list[p]] -= lu[list[p] * n + k] * v
    }
    for (let k = n - 1; k >= 0; k--) {
      const list = links[k]
      const row = k * n
      let v = work[k]
      for (let p = 0; p < list.length; p++) v -= lu[row + list[p]] * work[list[p]]
      work[k] = v / lu[row + k]
    }
    for (let k = 0; k < n; k++) x[order[k]] = work[k]
  }

  private solveDense(x: Float64Array): void {
    const n = this.nodeCount
    const lu = this.lu
    const perm = this.perm
    x.set(this.b)
    // apply recorded row swaps
    for (let k = 0; k < n; k++) {
      const p = perm[k]
      if (p !== k) {
        const t = x[k]
        x[k] = x[p]
        x[p] = t
      }
    }
    // forward substitution (L has unit diagonal)
    for (let i = 1; i < n; i++) {
      let s = x[i]
      const row = i * n
      for (let j = 0; j < i; j++) s -= lu[row + j] * x[j]
      x[i] = s
    }
    // back substitution
    for (let i = n - 1; i >= 0; i--) {
      let s = x[i]
      const row = i * n
      for (let j = i + 1; j < n; j++) s -= lu[row + j] * x[j]
      x[i] = s / lu[row + i]
    }
  }
}

export interface NewtonResult {
  converged: boolean
  iterations: number
  singular: boolean
}

/**
 * Newton-Raphson outer loop. `stampAll(x)` must restamp every device at the
 * candidate solution `x` (devices apply their own junction limiting and
 * remember the limited operating point between iterations).
 *
 * `x` is used as the initial guess and receives the final solution.
 */
export function solveNewton(
  sys: MnaSystem,
  stampAll: (x: Float64Array) => void,
  x: Float64Array,
  maxIter: number = NR_MAX_ITERS,
  tol: number = NR_TOL,
): NewtonResult {
  const n = sys.nodeCount
  if (n === 0) return { converged: true, iterations: 0, singular: false }
  const xNext = sys.scratch

  for (let iter = 1; iter <= maxIter; iter++) {
    sys.beginStamp()
    limited = false
    stampAll(x)
    // devices were evaluated somewhere other than x: x settling proves nothing
    const held = limited
    if (!sys.factorIfNeeded()) {
      return { converged: false, iterations: iter, singular: true }
    }
    sys.solveInto(xNext)

    let maxDelta = 0
    for (let i = 0; i < n; i++) {
      const d = Math.abs(xNext[i] - x[i])
      if (d > maxDelta) maxDelta = d
    }
    x.set(xNext)
    if (maxDelta < tol && !held) return { converged: true, iterations: iter, singular: false }
    if (!Number.isFinite(maxDelta)) return { converged: false, iterations: iter, singular: false }
  }
  return { converged: false, iterations: maxIter, singular: false }
}
