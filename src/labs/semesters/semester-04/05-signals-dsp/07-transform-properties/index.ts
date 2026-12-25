import { modelLab } from "@/labs/model/model-lab";
import {
  abs,
  circularConvolve,
  type Complex,
  dft,
  mul,
  range,
  sum,
} from "@/labs/model/signals";
import { stemPlot, stems } from "@/labs/model/views";

const N = 8;
const X1 = [1, 2, 3, 0, -1, 0, 0, 1];
const X2 = [1, 0.5, 0.25, 0, 0, 0, 0, 0];
const turn = (t: number): Complex => [
  Math.cos(2 * Math.PI * t),
  Math.sin(2 * Math.PI * t),
];
const plus = ([a, b]: Complex, [c, d]: Complex): Complex => [a + c, b + d];
const F1 = dft(X1);
const F2 = dft(X2);

/** The DFT of the changed sequence, and the spectrum the property predicts. */
const PROPERTIES: Record<
  string,
  {
    label: string;
    rule: string;
    run: (m: number) => { x: number[]; left: Complex[]; right: Complex[] };
  }
> = {
  linear: {
    label: "Linearity",
    rule: "m·x₁ + x₂  →  m·X₁[k] + X₂[k]",
    run: (m) => {
      const x = X1.map((v, n) => m * v + X2[n]);
      return {
        x,
        left: dft(x),
        right: F1.map((v, k) => plus(mul(v, [m, 0]), F2[k])),
      };
    },
  },
  shift: {
    label: "Circular time shift",
    rule: "x₁[(n − m) mod N]  →  X₁[k] · e^(−j2πkm/N)",
    run: (m) => {
      const x = range(N).map((n) => X1[(n - m + N) % N]);
      return {
        x,
        left: dft(x),
        right: F1.map((v, k) => mul(v, turn((-k * m) / N))),
      };
    },
  },
  modulate: {
    label: "Frequency shift",
    rule: "x₁[n] · cos(2πmn/N)  →  (X₁[k−m] + X₁[k+m]) / 2",
    run: (m) => {
      const x = X1.map((v, n) => v * turn((m * n) / N)[0]);
      return {
        x,
        left: dft(x),
        right: range(N).map((k) =>
          mul(plus(F1[(k - m + N) % N], F1[(k + m) % N]), [0.5, 0]),
        ),
      };
    },
  },
  reverse: {
    label: "Time reversal",
    rule: "x₁[(−n) mod N]  →  X₁[(−k) mod N]",
    run: () => {
      const x = range(N).map((n) => X1[(N - n) % N]);
      return { x, left: dft(x), right: range(N).map((k) => F1[(N - k) % N]) };
    },
  },
  convolve: {
    label: "Circular convolution",
    rule: "x₁ ⊛ x₂  →  X₁[k] · X₂[k]",
    run: () => {
      const x = circularConvolve(X1, X2);
      return { x, left: dft(x), right: F1.map((v, k) => mul(v, F2[k])) };
    },
  },
};

const tidy = (v: number) => (Math.abs(v) < 1e-9 ? 0 : v);
const words = ([a, b]: Complex) => {
  const [re, im] = [a, b].map((v) => tidy(+v.toFixed(3)));
  return `${re} ${im < 0 ? "−" : "+"} j${Math.abs(im)}`.replace(/^-/, "−");
};

export const transformPropertiesLab = modelLab({
  id: "transform-domain-properties",
  title: "Transform-Domain Properties",
  description:
    "Change a sequence and compare its DFT with the one that the property predicts: linearity, time shift, frequency shift, time reversal and circular convolution.",
  tags: [
    "dft",
    "time shift",
    "modulation",
    "circular convolution",
    "linearity",
  ],
  aim: "To verify the main properties of the DFT by computing both sides of each one.",
  theory: [
    "A property of the DFT says what happens to the spectrum when the sequence is changed. It saves computing the transform again. All indices are taken modulo N, because the DFT treats the N samples as one period.",
    "**Linearity.** The DFT of a weighted sum is the same weighted sum of the DFTs.",
    "**Time shift.** $$x[(n-m) \\bmod N] \\;\\to\\; X[k]\\,e^{-j2\\pi km/N}$$ A delay turns the phases and leaves the magnitudes as they are. **Frequency shift.** Multiplying by a cosine with $m$ cycles moves half of the spectrum up by $m$ bins and half down. This is modulation.",
    "**Time reversal** reverses the spectrum. For real samples that is the same as taking its conjugate.",
    "**Circular convolution** in time is multiplication in frequency: $$x_1 \\circledast x_2 \\;\\to\\; X_1[k]\\,X_2[k]$$ Fast filtering by the FFT is built on this property.",
  ],
  tools: [
    [
      "Sequences",
      "x₁ = {1, 2, 3, 0, −1, 0, 0, 1} and x₂ = {1, 0.5, 0.25, 0, 0, 0, 0, 0}",
    ],
    ["DFT", "N = 8, direct sum"],
    ["Comparator", "Largest difference between the two sides"],
  ],
  controls: [
    {
      kind: "choice",
      id: "property",
      label: "Property",
      options: Object.entries(PROPERTIES).map(
        ([k, p]) => [k, p.label] as const,
      ),
      value: "linear",
    },
    {
      kind: "range",
      id: "m",
      label: "m (weight or shift)",
      min: 0,
      max: 7,
      step: 1,
      value: 2,
    },
  ],
  compute: (v) => {
    const p = PROPERTIES[String(v.property)];
    const { x, left, right } = p.run(Number(v.m));
    const diff = Math.max(
      ...left.map((a, k) => abs([a[0] - right[k][0], a[1] - right[k][1]])),
    );
    return {
      views: [
        stemPlot(
          `Changed sequence. ${p.rule}`,
          [stems("changed sequence", x)],
          "value",
        ),
        stemPlot(
          "Magnitude of the DFT",
          [
            { ...stems("original |X₁[k]|", F1.map(abs)), style: "line" },
            stems("changed sequence", left.map(abs)),
          ],
          "|X[k]|",
          "k",
        ),
        {
          kind: "table",
          title: "Both sides of the property",
          headers: [
            "k",
            "DFT of the changed sequence",
            "Predicted by the property",
          ],
          rows: left.map((a, k) => [String(k), words(a), words(right[k])]),
        },
      ],
      readings: [
        {
          id: "holds",
          label: "Two sides equal",
          value: diff < 1e-9 ? "yes" : "no",
        },
        { id: "x0", label: "Changed DFT at k = 0", value: tidy(left[0][0]) },
        { id: "sum", label: "Sum of the sequence", value: tidy(sum(x)) },
        {
          id: "same",
          label: "Magnitudes unchanged",
          value: left.every((a, k) => Math.abs(abs(a) - abs(F1[k])) < 1e-9)
            ? "yes"
            : "no",
        },
      ],
    };
  },
  steps: [
    {
      label: "Check linearity",
      body: "The sequence is 2x₁ + x₂. The samples of x₁ add up to 6 and those of x₂ to 1.75, so the bin k = 0 must be 2 × 6 + 1.75 = 13.75. Compare the two columns for the other bins.",
      set: { property: "linear", m: 2 },
      expect: { holds: "yes", x0: 13.75, sum: 13.75 },
    },
    {
      label: "Shift in time",
      body: "Delay x₁ by 2. The last two samples come back at the front. The magnitudes stay on the original line for every m; only the phases turn. Move the m slider and watch the table.",
      set: { property: "shift" },
      expect: { holds: "yes", same: "yes", x0: 6 },
    },
    {
      label: "Shift in frequency",
      body: "Multiply x₁ by a cosine with 2 cycles. Each bin is now the average of the original bins two places below and above. At k = 0 that is the average of X₁[6] and X₁[2], which gives −3.",
      set: { property: "modulate" },
      expect: { holds: "yes", same: "no", x0: -3 },
    },
    {
      label: "Reverse the time",
      body: "The spectrum is reversed too. Because x₁ is real, the magnitudes do not change and each imaginary part changes its sign.",
      set: { property: "reverse" },
      expect: { holds: "yes", same: "yes", x0: 6 },
    },
    {
      label: "Convolve",
      body: "The circular convolution of x₁ and x₂ is computed sample by sample. Its DFT equals the product of the two DFTs. At k = 0 that is 6 × 1.75 = 10.5.",
      set: { property: "convolve" },
      expect: { holds: "yes", x0: 10.5, sum: 10.5 },
    },
  ],
  observations: {
    paragraphs: ["Both sides agree for every property and every m."],
    table: {
      headers: [
        "Property",
        "X[0] of the changed sequence",
        "Magnitudes unchanged",
      ],
      rows: [
        ["Linearity, 2x₁ + x₂", "13.75", "no"],
        ["Time shift", "6", "yes"],
        ["Frequency shift, m = 2", "−3", "no"],
        ["Time reversal", "6", "yes"],
        ["Circular convolution", "10.5", "no"],
      ],
    },
  },
  conclusion: [
    "Each property gives exactly the spectrum that a new transform would give.",
    "Shifting or reversing a real sequence changes only phases. Convolution becomes a simple product, which is what makes filtering in the frequency domain worthwhile.",
  ],
});
