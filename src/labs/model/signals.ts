// Signal processing for the DSP labs. Plain functions on plain arrays.

export type Complex = readonly [re: number, im: number];

export const range = (n: number, from = 0) =>
  Array.from({ length: n }, (_, i) => from + i);
export const linspace = (a: number, b: number, n: number) =>
  range(n).map((i) => a + ((b - a) * i) / (n - 1));
export const abs = ([a, b]: Complex) => Math.hypot(a, b);
export const mul = ([a, b]: Complex, [c, d]: Complex): Complex => [
  a * c - b * d,
  a * d + b * c,
];
export const div = (p: Complex, [c, d]: Complex): Complex => {
  const m = c * c + d * d;
  return mul(p, [c / m, -d / m]);
};
export const dB = (v: number) => 20 * Math.log10(Math.max(v, 1e-12));
export const sum = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);
export const peak = (v: readonly number[]) => Math.max(...v.map(Math.abs));

// ── sampling ───────────────────────────────────────────────────────────────

/** Frequency at which a tone comes out of an ideal reconstruction filter. */
export const aliasOf = (f: number, fs: number) =>
  Math.abs(f - fs * Math.round(f / fs));

// ── quantization and companding ────────────────────────────────────────────

/** Mid-rise quantizer with 2^bits steps over ±1. */
export function quantize(x: number, bits: number): number {
  const step = 2 / 2 ** bits;
  const top = 1 - step / 2;
  return Math.min(top, Math.max(-top, (Math.floor(x / step) + 0.5) * step));
}
export type Law = "none" | "mu" | "a";
export const MU = 255;
export const A = 87.6;
export function compress(x: number, law: Law): number {
  const s = Math.sign(x);
  const v = Math.abs(x);
  if (law === "mu") return (s * Math.log(1 + MU * v)) / Math.log(1 + MU);
  if (law === "a")
    return (
      (s * (v < 1 / A ? A * v : 1 + Math.log(A * v))) / (1 + Math.log(A))
    );
  return x;
}
export function expand(y: number, law: Law): number {
  const s = Math.sign(y);
  const v = Math.abs(y);
  if (law === "mu") return (s * ((1 + MU) ** v - 1)) / MU;
  if (law === "a") {
    const k = 1 + Math.log(A);
    return (s * (v < 1 / k ? v * k : Math.exp(v * k - 1))) / A;
  }
  return y;
}
/** Signal to quantization noise ratio of a sine, measured on many samples. */
export function sqnr(amplitude: number, bits: number, law: Law = "none") {
  const golden = (Math.sqrt(5) - 1) / 2; // hits every phase evenly
  let signal = 0;
  let noise = 0;
  for (let i = 0; i < 8192; i++) {
    const x = amplitude * Math.sin(2 * Math.PI * golden * i);
    const y = expand(quantize(compress(x, law), bits), law);
    signal += x * x;
    noise += (y - x) ** 2;
  }
  return 10 * Math.log10(signal / noise);
}

// ── convolution and DFT ────────────────────────────────────────────────────

export function convolve(x: readonly number[], h: readonly number[]) {
  const y = new Array<number>(x.length + h.length - 1).fill(0);
  x.forEach((a, i) => h.forEach((b, k) => (y[i + k] += a * b)));
  return y;
}
export function add(a: readonly number[], b: readonly number[]) {
  return range(Math.max(a.length, b.length)).map(
    (i) => (a[i] ?? 0) + (b[i] ?? 0),
  );
}
export function dft(x: readonly (number | Complex)[]): Complex[] {
  const n = x.length;
  return range(n).map((k) => {
    let re = 0;
    let im = 0;
    x.forEach((v, i) => {
      const [a, b] = typeof v === "number" ? [v, 0] : v;
      const t = (-2 * Math.PI * ((k * i) % n)) / n;
      re += a * Math.cos(t) - b * Math.sin(t);
      im += a * Math.sin(t) + b * Math.cos(t);
    });
    return [re, im];
  });
}
export function idft(X: readonly Complex[]): Complex[] {
  // the DFT of the conjugate, conjugated and divided by N
  return dft(X.map(([a, b]): Complex => [a, -b])).map(
    ([a, b]): Complex => [a / X.length, -b / X.length],
  );
}
export function circularConvolve(x: readonly number[], h: readonly number[]) {
  const n = x.length;
  return range(n).map((i) =>
    sum(range(n).map((k) => x[k] * h[(i - k + n) % n])),
  );
}

// ── FIR by the window method ───────────────────────────────────────────────

export type WindowName = "rectangular" | "hann" | "hamming" | "blackman";
export function windowOf(name: WindowName, n: number): number[] {
  const c = (i: number, m: number) => Math.cos((2 * Math.PI * m * i) / (n - 1));
  return range(n).map((i) => {
    if (name === "hann") return 0.5 - 0.5 * c(i, 1);
    if (name === "hamming") return 0.54 - 0.46 * c(i, 1);
    if (name === "blackman") return 0.42 - 0.5 * c(i, 1) + 0.08 * c(i, 2);
    return 1;
  });
}
export type Band = "lowpass" | "highpass" | "bandpass" | "bandstop";
/** Windowed-sinc filter with an odd number of taps; frequencies in cycles per sample. */
export function firDesign(
  band: Band,
  taps: number,
  window: WindowName,
  f1: number,
  f2 = 0.5,
): number[] {
  const mid = (taps - 1) / 2;
  const w = windowOf(window, taps);
  const low = (fc: number) => (n: number) =>
    n === mid
      ? 2 * fc
      : Math.sin(2 * Math.PI * fc * (n - mid)) / (Math.PI * (n - mid));
  const all = (n: number) => (n === mid ? 1 : 0);
  const [a, b] = [low(f1), low(f2)];
  const ideal = {
    lowpass: a,
    highpass: (n: number) => all(n) - a(n),
    bandpass: (n: number) => b(n) - a(n),
    bandstop: (n: number) => all(n) - b(n) + a(n),
  }[band];
  return w.map((v, n) => v * ideal(n));
}
/** Magnitude of a FIR filter's response at a frequency in cycles per sample. */
export function firGain(h: readonly number[], f: number): number {
  let re = 0;
  let im = 0;
  h.forEach((v, n) => {
    re += v * Math.cos(2 * Math.PI * f * n);
    im -= v * Math.sin(2 * Math.PI * f * n);
  });
  return Math.hypot(re, im);
}
/**
 * Highest side lobe of a stop band, in dB below 0: walk from the band edge
 * `from` towards `to`, past the first zero, and take the largest value after it.
 */
export function stopbandPeak(
  h: readonly number[],
  from: number,
  to: number,
): { attenuation: number; edge: number } {
  const n = 1200;
  const f = linspace(from, to, n);
  const g = f.map((v) => firGain(h, v));
  let i = 1;
  while (i < n - 1 && !(g[i] <= g[i - 1] && g[i] < g[i + 1])) i++;
  const top = Math.max(...g.slice(i));
  // the band begins where the response first falls below that lobe
  const edge = f[g.findIndex((v) => v <= top)];
  return { attenuation: -dB(top), edge };
}

// ── IIR by the bilinear transform ──────────────────────────────────────────

export type Prototype = "butterworth" | "chebyshev";
export type Zpk = { zeros: number; poles: Complex[]; gain: number };
/** Low-pass filter; all zeros lie at z = −1. `fc` in cycles per sample. */
export function iirDesign(
  kind: Prototype,
  order: number,
  fc: number,
  rippleDb = 1,
): Zpk {
  const warp = Math.tan(Math.PI * fc); // s = (1 − z⁻¹)/(1 + z⁻¹)
  const eps = Math.sqrt(10 ** (rippleDb / 10) - 1);
  const v = Math.asinh(1 / eps) / order;
  const poles = range(order).map((k): Complex => {
    const t = (Math.PI * (2 * k + 1)) / (2 * order);
    const s: Complex =
      kind === "butterworth"
        ? [-Math.sin(t) * warp, Math.cos(t) * warp]
        : [
            -Math.sinh(v) * Math.sin(t) * warp,
            Math.cosh(v) * Math.cos(t) * warp,
          ];
    return div([1 + s[0], s[1]], [1 - s[0], -s[1]]);
  });
  // gain 1 at zero frequency, but for an even Chebyshev filter, which starts at the ripple
  const dc =
    kind === "chebyshev" && order % 2 === 0 ? 1 / Math.hypot(1, eps) : 1;
  const at1 = poles.reduce<Complex>((p, [a, b]) => mul(p, [1 - a, -b]), [1, 0]);
  return { zeros: order, poles, gain: (dc * abs(at1)) / 2 ** order };
}
export function iirGain({ zeros, poles, gain }: Zpk, f: number): number {
  const z: Complex = [Math.cos(2 * Math.PI * f), Math.sin(2 * Math.PI * f)];
  const below = poles.reduce(
    (p, [a, b]) => p * Math.hypot(z[0] - a, z[1] - b),
    1,
  );
  return (gain * Math.hypot(z[0] + 1, z[1]) ** zeros) / below;
}

// ── Fourier series ─────────────────────────────────────────────────────────

export type Wave = "square" | "triangle" | "sawtooth" | "pulse";
/** One period of the wave for t in 0…1; amplitude 1, a pulse goes from 0 to 1. */
export function waveAt(wave: Wave, t: number, duty = 0.25): number {
  const u = t - Math.floor(t);
  if (wave === "square") return u === 0 || u === 0.5 ? 0 : u < 0.5 ? 1 : -1;
  if (wave === "triangle") return u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4;
  if (wave === "sawtooth") return u === 0.5 ? 0 : u < 0.5 ? 2 * u : 2 * u - 2;
  return u < duty / 2 || u > 1 - duty / 2 ? 1 : 0;
}
/** a_n (cosine) and b_n (sine) coefficients; a_0 is the mean value. */
export function fourier(wave: Wave, n: number, duty = 0.25): Complex {
  const pn = Math.PI * n;
  if (wave === "pulse")
    return n === 0 ? [duty, 0] : [(2 / pn) * Math.sin(pn * duty), 0];
  if (n === 0) return [0, 0];
  if (wave === "square") return [0, n % 2 ? 4 / pn : 0];
  if (wave === "triangle")
    return [0, (8 / pn ** 2) * Math.sin((n * Math.PI) / 2)];
  return [0, (2 / pn) * (n % 2 ? 1 : -1)];
}
export const partialSum = (wave: Wave, terms: number, t: number, duty = 0.25) =>
  sum(
    range(terms + 1).map((n) => {
      const [a, b] = fourier(wave, n, duty);
      const w = 2 * Math.PI * n * t;
      return a * Math.cos(w) + b * Math.sin(w);
    }),
  );
