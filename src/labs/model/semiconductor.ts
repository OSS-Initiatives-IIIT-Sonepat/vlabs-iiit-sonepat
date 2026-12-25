// Silicon in thermal equilibrium, the abrupt pn junction and the MOS
// capacitor. Lengths in cm, energies in eV, temperature in kelvin.

export const Q = 1.602177e-19;
export const KB = 8.617333e-5; // eV/K
export const EPS_SI = 11.7 * 8.854188e-14; // F/cm
export const EPS_OX = 3.9 * 8.854188e-14;

/** Band gap of silicon (Varshni). */
export const bandGap = (T: number) => 1.17 - (4.73e-4 * T * T) / (T + 636);
/** Effective densities of states (Green 1990 at 300 K). */
export const nc = (T: number) => 2.86e19 * (T / 300) ** 1.5;
export const nv = (T: number) => 3.1e19 * (T / 300) ** 1.5;
export const intrinsic = (T: number) =>
  Math.sqrt(nc(T) * nv(T)) * Math.exp(-bandGap(T) / (2 * KB * T));

export type Dopant = "phosphorus" | "boron";
const LEVEL = 0.045; // eV from the band edge, for both

export type Equilibrium = {
  n: number;
  p: number;
  /** Fermi level above the valence band edge. */
  ef: number;
  ei: number;
  gap: number;
  ionised: number;
};
/** Charge neutrality with incomplete ionisation, solved by bisection. */
export function equilibrium(
  dopant: Dopant,
  density: number,
  T: number,
): Equilibrium {
  const kT = KB * T;
  const gap = bandGap(T);
  const at = (ef: number) => {
    const n = nc(T) * Math.exp((ef - gap) / kT);
    const p = nv(T) * Math.exp(-ef / kT);
    const ionised =
      dopant === "phosphorus"
        ? density / (1 + 2 * Math.exp((ef - (gap - LEVEL)) / kT))
        : density / (1 + 4 * Math.exp((LEVEL - ef) / kT));
    const charge = p - n + (dopant === "phosphorus" ? ionised : -ionised);
    return { n, p, ionised, charge };
  };
  let [lo, hi] = [-0.2, gap + 0.2];
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid).charge > 0) lo = mid;
    else hi = mid;
  }
  const ef = (lo + hi) / 2;
  const { n, p, ionised } = at(ef);
  return {
    n,
    p,
    ef,
    ei: gap / 2 + (kT / 2) * Math.log(nv(T) / nc(T)),
    gap,
    ionised: ionised / density,
  };
}

// ── pn junction ────────────────────────────────────────────────────────────

export type Junction = {
  vbi: number;
  /** Widths on the two sides (cm). */
  xp: number;
  xn: number;
  /** Largest field (V/cm). */
  field: number;
  /** Capacitance per area (F/cm²). */
  c: number;
};
/** Abrupt junction in the depletion approximation; `v` is negative in reverse. */
export function junction(
  na: number,
  nd: number,
  v: number,
  T = 300,
): Junction {
  const vbi = KB * T * Math.log((na * nd) / intrinsic(T) ** 2);
  const w = Math.sqrt(((2 * EPS_SI * (vbi - v)) / Q) * (1 / na + 1 / nd));
  const xp = (w * nd) / (na + nd);
  return {
    vbi,
    xp,
    xn: w - xp,
    field: (Q * na * xp) / EPS_SI,
    c: EPS_SI / w,
  };
}

// ── MOS capacitor on n-type silicon ("PMOS capacitor") ─────────────────────

export type Mos = {
  /** Donors in the substrate (cm⁻³). */
  nd: number;
  /** Oxide thickness (cm). */
  tox: number;
  /** Fixed oxide charge (charges per cm²). */
  qf?: number;
};
const VT = KB * 300;
/** Semiconductor charge per area at surface potential `s` (C/cm²). */
export function surfaceCharge(nd: number, s: number, minority = true): number {
  const u = s / VT;
  const r = minority ? (intrinsic(300) / nd) ** 2 : 0;
  const g = Math.exp(u) - u - 1 + r * (Math.exp(-u) + u - 1);
  return -Math.sign(s) * Math.sqrt(2 * Q * EPS_SI * nd * VT * Math.max(g, 0));
}
export function mosConstants({ nd, tox, qf = 0 }: Mos) {
  const cox = EPS_OX / tox;
  const phiF = VT * Math.log(nd / intrinsic(300));
  const wMax = Math.sqrt((4 * EPS_SI * phiF) / (Q * nd));
  const vfb = -(Q * qf) / cox;
  return {
    cox,
    phiF,
    wMax,
    vfb,
    vt: vfb - 2 * phiF - (Q * nd * wMax) / cox,
    /** High-frequency capacitance in inversion. */
    cMin: 1 / (1 / cox + wMax / EPS_SI),
  };
}
/** Surface potential for a gate voltage; positive bends the bands down. */
export function surfacePotential(mos: Mos, vg: number): number {
  const { cox, vfb } = mosConstants(mos);
  const gate = (s: number) => vfb + s - surfaceCharge(mos.nd, s) / cox;
  let [lo, hi] = [-1.5, 0.6];
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (gate(mid) < vg) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
export type Regime = "accumulation" | "flat band" | "depletion" | "inversion";
export function regimeOf(mos: Mos, vg: number): Regime {
  const { phiF } = mosConstants(mos);
  const s = surfacePotential(mos, vg);
  if (Math.abs(s) < 0.005) return "flat band";
  if (s > 0) return "accumulation";
  return s > -2 * phiF ? "depletion" : "inversion";
}
/** Small-signal capacitance per area; `slow` lets the holes follow. */
export function mosCapacitance(mos: Mos, vg: number, slow: boolean): number {
  const { cox, phiF } = mosConstants(mos);
  let s = surfacePotential(mos, vg);
  if (!slow) s = Math.max(s, -2 * phiF);
  if (Math.abs(s) < 1e-4) s = 1e-4;
  const h = 1e-5;
  const cs = Math.abs(
    (surfaceCharge(mos.nd, s + h, slow) - surfaceCharge(mos.nd, s - h, slow)) /
      (2 * h),
  );
  return (cox * cs) / (cox + cs);
}
/** Potential against depth, from the surface to `depth` (cm). */
export function bandBending(
  mos: Mos,
  vg: number,
  depth: number,
  points = 160,
): [x: number, potential: number][] {
  const steps = points * 40;
  const dx = depth / steps;
  let s = surfacePotential(mos, vg);
  const out: [number, number][] = [[0, s]];
  for (let i = 1; i <= steps; i++) {
    // the field at any depth follows from the potential there (Gauss)
    const slope = (v: number) => surfaceCharge(mos.nd, v) / EPS_SI;
    const half = s + (slope(s) * dx) / 2;
    const next = s + slope(half) * dx;
    s = Math.sign(next) === Math.sign(s) ? next : 0;
    if (i % 40 === 0) out.push([i * dx, s]);
  }
  return out;
}
