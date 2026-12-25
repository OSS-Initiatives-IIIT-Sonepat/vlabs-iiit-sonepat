import { modelLab } from "@/labs/model/model-lab";
import { abs, dft, idft, peak, range, sum } from "@/labs/model/signals";
import { stemPlot, stems } from "@/labs/model/views";

const SHAPES: Record<
  string,
  [string, (n: number, N: number, cycles: number) => number]
> = {
  cosine: ["Cosine", (n, N, c) => Math.cos((2 * Math.PI * c * n) / N)],
  sine: ["Sine", (n, N, c) => Math.sin((2 * Math.PI * c * n) / N)],
  impulse: ["Impulse at n = 0", (n) => (n === 0 ? 1 : 0)],
  constant: ["Constant 1", () => 1],
  pulse: ["Pulse, 4 samples", (n) => (n < 4 ? 1 : 0)],
};

export const dftIdftLab = modelLab({
  id: "dft-idft",
  title: "DFT and Inverse DFT",
  description:
    "Take the discrete Fourier transform of short sequences, read its magnitude and phase, and rebuild the sequence with the inverse transform.",
  tags: ["dft", "idft", "spectrum", "leakage", "parseval"],
  aim: "To compute the DFT of basic sequences, to interpret its magnitude and phase, and to recover each sequence with the inverse DFT.",
  theory: [
    "The discrete Fourier transform (DFT) turns N samples into N complex numbers: $$X[k] = \\sum_{n=0}^{N-1} x[n]\\,e^{-j 2\\pi kn/N}$$ $X[k]$ tells how much of the frequency with $k$ cycles in N samples is present, and with what phase. In hertz, bin $k$ is $k f_s / N$.",
    "The inverse (IDFT) gives the samples back exactly: $$x[n] = \\frac{1}{N}\\sum_{k=0}^{N-1} X[k]\\,e^{j 2\\pi kn/N}$$",
    "A real cosine with a whole number $m$ of cycles gives two lines of height $N/2$, at $k = m$ and $k = N - m$. The second is the negative frequency $-m$. For real samples $X[N-k]$ is always the conjugate of $X[k]$.",
    "If the number of cycles is not whole, the N samples do not repeat smoothly, and the line spreads over all bins. This is **leakage**.",
    "Parseval's relation says that both sides hold the same energy: $$\\sum |x[n]|^2 = \\frac{1}{N}\\sum |X[k]|^2$$",
  ],
  tools: [
    ["Sequences", "Cosine, sine, impulse, constant and pulse"],
    ["DFT and IDFT", "Direct sums, N = 8, 16 or 32"],
    ["Displays", "Samples, magnitude and phase"],
  ],
  controls: [
    {
      kind: "choice",
      id: "shape",
      label: "Sequence x[n]",
      options: Object.entries(SHAPES).map(([k, [l]]) => [k, l] as const),
      value: "cosine",
    },
    {
      kind: "range",
      id: "cycles",
      label: "Cycles in N samples (sine, cosine)",
      min: 0.5,
      max: 4,
      step: 0.25,
      value: 2,
    },
    {
      kind: "choice",
      id: "N",
      label: "Length N",
      options: [
        ["8", "8"],
        ["16", "16"],
        ["32", "32"],
      ],
      value: "16",
    },
  ],
  compute: (v) => {
    const N = Number(v.N);
    const x = range(N).map((n) =>
      SHAPES[String(v.shape)][1](n, N, Number(v.cycles)),
    );
    const X = dft(x);
    const mag = X.map(abs).map((m) => (m < 1e-9 ? 0 : m));
    // the phase of a zero means nothing
    const phase = X.map(([a, b], k) =>
      mag[k] < 1e-6
        ? 0
        : (Math.atan2(Math.abs(b) < 1e-9 ? 0 : b, a) * 180) / Math.PI,
    );
    const back = idft(X).map(([a]) => a);
    const top = Math.max(...mag);
    const bin = mag.findIndex((m) => m > top - 1e-6);
    return {
      views: [
        stemPlot(
          "Samples x[n], and the samples given back by the IDFT",
          [
            stems("x[n]", x),
            {
              name: "IDFT",
              style: "line",
              points: back.map((y, n) => [n, y] as const),
            },
          ],
          "value",
        ),
        stemPlot("Magnitude |X[k]|", [stems("|X[k]|", mag)], "|X[k]|", "k"),
        {
          ...stemPlot(
            "Phase of X[k] (0 where X[k] = 0)",
            [stems("phase", phase)],
            "degrees",
            "k",
            160,
          ),
          y: {
            label: "degrees",
            min: -200,
            max: 200,
            ticks: [-180, -90, 0, 90, 180],
          },
        },
      ],
      readings: [
        { id: "bin", label: "First highest bin k", value: bin },
        { id: "height", label: "Its height", value: top },
        {
          id: "angle",
          label: "Its phase",
          value: phase[bin],
          unit: "°",
          digits: 0,
        },
        {
          id: "lines",
          label: "Bins not zero",
          value: mag.filter((m) => m > 1e-6).length,
        },
        { id: "ex", label: "Σ|x|²", value: sum(x.map((s) => s * s)) },
        { id: "eX", label: "Σ|X|² / N", value: sum(mag.map((m) => m * m)) / N },
        {
          id: "error",
          label: "IDFT error below 10⁻⁹",
          value: peak(back.map((y, n) => y - x[n])) < 1e-9 ? "yes" : "no",
        },
      ],
    };
  },
  steps: [
    {
      label: "Transform a cosine",
      body: "Take N = 16 samples of a cosine with 2 cycles. There are two lines, at k = 2 and k = 14, each N/2 = 8 high. The phase of both is 0.",
      set: { shape: "cosine", cycles: 2, N: "16" },
      expect: { bin: 2, height: 8, angle: 0, lines: 2, error: "yes" },
    },
    {
      label: "Transform a sine",
      body: "Choose the sine. The magnitude is the same, but the phase at k = 2 is −90° and at k = 14 it is +90°. The phase is all that tells a sine from a cosine.",
      set: { shape: "sine" },
      expect: { bin: 2, height: 8, angle: -90, lines: 2 },
    },
    {
      label: "Try an impulse and a constant",
      body: "An impulse has all 16 bins at height 1: it contains every frequency equally. Then choose Constant: it is the opposite, a single line of height 16 at k = 0.",
      set: { shape: "impulse" },
      expect: { height: 1, lines: 16, ex: 1, eX: 1 },
    },
    {
      label: "Transform a pulse",
      body: "Four ones in 16 samples give the sum 4 at k = 0. The magnitude falls to zero at k = 4, 8 and 12, where whole cycles fit into the pulse. The energy is 4 on both sides.",
      set: { shape: "pulse" },
      expect: { bin: 0, height: 4, lines: 13, ex: 4, eX: 4 },
    },
    {
      label: "Make the spectrum leak",
      body: "Return to the cosine and set 2.5 cycles. No bin matches it, so every bin gets a part and the highest line is only 5.4 instead of 8. The IDFT still gives back the exact samples: leakage is not an error of the transform.",
      set: { shape: "cosine", cycles: 2.5 },
      expect: { lines: 16, height: 5.44, error: "yes" },
    },
    {
      label: "Take more samples of it",
      body: "With N = 32 and 2.5 cycles the same thing happens on a finer scale. Set 3 cycles, and the leakage is gone: two lines of height 16.",
      set: { N: "32", cycles: 3 },
      expect: { bin: 3, height: 16, lines: 2 },
    },
  ],
  observations: {
    paragraphs: ["N = 16. The IDFT returns every sequence unchanged."],
    table: {
      headers: ["Sequence", "Highest |X[k]|", "At k", "Bins not zero"],
      rows: [
        ["Cosine, 2 cycles", "8", "2 and 14", "2"],
        ["Sine, 2 cycles", "8 (∓90°)", "2 and 14", "2"],
        ["Impulse", "1", "all", "16"],
        ["Constant 1", "16", "0", "1"],
        ["Pulse, 4 samples", "4", "0", "13"],
      ],
    },
  },
  conclusion: [
    "The DFT shows which whole-cycle frequencies make up a block of samples, and the inverse DFT restores the block exactly.",
    "A frequency that does not fit a whole number of cycles into the block leaks into every bin.",
  ],
});
