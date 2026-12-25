import { modelLab } from "@/labs/model/model-lab";
import {
  fourier,
  linspace,
  partialSum,
  range,
  sum,
  type Wave,
  waveAt,
} from "@/labs/model/signals";
import { curve, stemPlot, stems } from "@/labs/model/views";

const SHOWN = 15;

export const fourierCoefficientsLab = modelLab({
  id: "fourier-series-coefficients",
  title: "Fourier Coefficients of a Periodic Signal",
  description:
    "Build a square, triangle, sawtooth or pulse wave from its harmonics. Read the coefficients, the share of the power and the overshoot at a jump.",
  tags: ["fourier series", "harmonics", "gibbs", "square wave", "spectrum"],
  aim: "To find the Fourier coefficients of common periodic waves, and to rebuild each wave from a limited number of harmonics.",
  theory: [
    "A periodic signal of period $T$ is a sum of sines and cosines at multiples of $f_0 = 1/T$: $$x(t) = a_0 + \\sum_{n=1}^{\\infty} \\left(a_n \\cos 2\\pi n f_0 t + b_n \\sin 2\\pi n f_0 t\\right)$$",
    "The coefficients come from averages over one period: $$a_0 = \\frac{1}{T}\\int_T x\\,dt, \\quad a_n = \\frac{2}{T}\\int_T x \\cos(2\\pi n f_0 t)\\,dt, \\quad b_n = \\frac{2}{T}\\int_T x \\sin(2\\pi n f_0 t)\\,dt$$ $a_0$ is the mean value. An odd wave has only sine terms and an even wave only cosine terms.",
    "For amplitude 1: the square wave has $b_n = 4/(\\pi n)$ for odd $n$; the triangle has $b_n = \\pm 8/(\\pi n)^2$ for odd $n$; the sawtooth has $b_n = \\pm 2/(\\pi n)$ for all $n$. A pulse of height 1 and duty cycle $D$ has $a_0 = D$ and $a_n = \\frac{2}{\\pi n}\\sin(\\pi n D)$.",
    "Near a jump the sum overshoots by about 9 % of the jump. More harmonics make the overshoot narrower, not lower. This is the **Gibbs phenomenon**.",
    "By Parseval's relation the mean power is $a_0^2 + \\frac{1}{2}\\sum (a_n^2 + b_n^2)$, so the share of the power in the first harmonics shows how good the approximation is.",
  ],
  tools: [
    ["Waves", "Square, triangle and sawtooth (±1), pulse (0 to 1)"],
    ["Harmonics", "1 to 50"],
    ["Displays", "Wave with its partial sum, and the first 15 amplitudes"],
  ],
  controls: [
    {
      kind: "choice",
      id: "wave",
      label: "Wave",
      options: [
        ["square", "Square"],
        ["triangle", "Triangle"],
        ["sawtooth", "Sawtooth"],
        ["pulse", "Pulse"],
      ],
      value: "square",
    },
    {
      kind: "range",
      id: "terms",
      label: "Harmonics used",
      min: 1,
      max: 50,
      step: 1,
      value: 1,
    },
    {
      kind: "range",
      id: "duty",
      label: "Duty cycle (pulse)",
      min: 0.05,
      max: 0.5,
      step: 0.05,
      value: 0.25,
    },
  ],
  compute: (v) => {
    const wave = v.wave as Wave;
    const terms = Number(v.terms);
    const duty = Number(v.duty);
    const series = (t: number) => partialSum(wave, terms, t, duty);
    const amp = range(SHOWN + 1).map((n) =>
      Math.hypot(...fourier(wave, n, duty)),
    );
    const mean = { square: 1, triangle: 1 / 3, sawtooth: 1 / 3, pulse: duty }[
      wave
    ];
    const power =
      fourier(wave, 0, duty)[0] ** 2 +
      sum(
        range(terms, 1).map(
          (n) => Math.hypot(...fourier(wave, n, duty)) ** 2 / 2,
        ),
      );
    const [a1, b1] = fourier(wave, 1, duty);
    return {
      views: [
        {
          kind: "plot",
          title: "Wave and the sum of its harmonics",
          height: 260,
          x: { label: "time (periods)", min: 0, max: 2 },
          y: { label: "x(t)", min: -1.5, max: 1.5 },
          series: [
            curve("wave", (t) => waveAt(wave, t, duty), 0, 2, 1001),
            curve("sum", series, 0, 2, 1001),
          ],
        },
        stemPlot(
          "Amplitude of each harmonic (n = 0 is the mean)",
          [stems("amplitude", amp)],
          "amplitude",
        ),
      ],
      readings: [
        { id: "a0", label: "Mean a₀", value: fourier(wave, 0, duty)[0] },
        { id: "a1", label: "a₁", value: a1, digits: 3 },
        { id: "b1", label: "b₁", value: b1, digits: 3 },
        {
          id: "third",
          label: "3rd harmonic / 1st",
          value: amp[3] / amp[1],
          digits: 3,
        },
        {
          id: "power",
          label: "Power in the sum",
          value: (100 * power) / mean,
          unit: "%",
          digits: 1,
        },
        {
          id: "peak",
          label: "Peak of the sum",
          value: Math.max(...linspace(0, 1, 4001).map(series)),
          digits: 3,
        },
      ],
    };
  },
  steps: [
    {
      label: "One harmonic of a square wave",
      body: "The first term is a sine of amplitude 4/π = 1.273, larger than the wave itself. It already carries 81 % of the power.",
      set: { wave: "square", terms: 1 },
      expect: { a0: 0, a1: 0, b1: 1.273, power: 81.06, peak: 1.273 },
    },
    {
      label: "Add the third and fifth",
      body: "Use 5 harmonics. The even ones are zero, so three sines are added. The third is one third of the first. The sum has 93 % of the power and begins to look square.",
      set: { terms: 5 },
      expect: { third: 0.333, power: 93.3 },
    },
    {
      label: "Look for the overshoot",
      body: "Use 49 harmonics. The top is flat, but next to each jump the sum still reaches 1.18, which is 9 % of the jump of 2 above the wave. Move the slider: the spike gets narrower but not lower.",
      set: { terms: 49 },
      expect: { peak: [1.179, 0.003], power: [99.2, 0.1] },
    },
    {
      label: "Compare with a triangle",
      body: "A triangle has no jumps, so its harmonics fall as 1/n². The third is one ninth of the first, and with 5 harmonics the sum has 99.9 % of the power and no overshoot.",
      set: { wave: "triangle", terms: 5 },
      expect: { b1: 0.811, third: 0.111, power: [99.9, 0.1] },
    },
    {
      label: "Compare with a sawtooth",
      body: "The sawtooth contains even and odd harmonics, falling as 1/n. With 5 of them the sum has 89 % of the power.",
      set: { wave: "sawtooth" },
      expect: { b1: 0.637, third: 0.333, power: [89, 0.2] },
    },
    {
      label: "Try a pulse",
      body: "Choose the pulse with a duty cycle of 0.25. It has a mean of 0.25 and only cosine terms. Harmonics 4, 8 and 12 are zero, because 1/D = 4. Make the pulse narrower and the zeros move to higher harmonics: a short pulse has a wide spectrum.",
      set: { wave: "pulse", duty: 0.25 },
      expect: { a0: 0.25, a1: 0.45, b1: 0, third: 0.333, power: 91.9 },
    },
  ],
  observations: {
    paragraphs: ["Amplitude 1. The power is that of the first 5 harmonics."],
    table: {
      headers: ["Wave", "a₀", "1st harmonic", "3rd / 1st", "Power with 5"],
      rows: [
        ["Square", "0", "1.273 (sine)", "1/3", "93.3 %"],
        ["Triangle", "0", "0.811 (sine)", "1/9", "99.9 %"],
        ["Sawtooth", "0", "0.637 (sine)", "1/3", "89.0 %"],
        ["Pulse, D = 0.25", "0.25", "0.450 (cosine)", "1/3", "91.9 %"],
      ],
    },
  },
  conclusion: [
    "The smoother the wave, the faster its harmonics fall: as 1/n for waves with jumps and as 1/n² for a triangle.",
    "A few harmonics carry most of the power, but at a jump the sum always overshoots by about 9 %.",
  ],
});
