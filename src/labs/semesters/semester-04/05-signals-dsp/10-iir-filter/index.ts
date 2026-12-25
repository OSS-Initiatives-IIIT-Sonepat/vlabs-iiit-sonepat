import { modelLab } from "@/labs/model/model-lab";
import {
  abs,
  dB,
  firDesign,
  firGain,
  iirDesign,
  iirGain,
  type Prototype,
  range,
} from "@/labs/model/signals";
import { type Point } from "@/labs/model/types";
import { curve } from "@/labs/model/views";

const FS = 8000;
const RIPPLE = 1;

export const iirFilterLab = modelLab({
  id: "iir-filter-design",
  title: "IIR Filters: Butterworth and Chebyshev",
  description:
    "Design low-pass filters with feedback by the bilinear transform, read their gain and poles, and compare the work with that of an FIR filter.",
  tags: [
    "iir",
    "butterworth",
    "chebyshev",
    "bilinear transform",
    "poles",
    "digital filter",
  ],
  aim: "To design Butterworth and Chebyshev IIR low-pass filters, to measure their roll-off, and to relate it to the poles in the z-plane.",
  theory: [
    "An infinite impulse response (IIR) filter also uses its own past outputs: $$y[n] = \\sum_{k=0}^{N} b_k\\,x[n-k] - \\sum_{k=1}^{N} a_k\\,y[n-k]$$ The feedback makes it sharp with few coefficients. It is stable only if all its poles lie inside the unit circle of the z-plane.",
    "Such filters are taken over from analog designs. The **bilinear transform** replaces $$s \\to \\frac{1 - z^{-1}}{1 + z^{-1}}$$ It bends the frequency scale, so the analog filter is designed for the pre-warped frequency $\\tan(\\pi f_c/f_s)$; then the digital filter has its cut-off exactly at $f_c$.",
    "The **Butterworth** filter is the flattest: $$|H|^2 = \\frac{1}{1 + \\Omega^{2N}}, \\qquad \\Omega = \\frac{\\tan(\\pi f/f_s)}{\\tan(\\pi f_c/f_s)}$$ Its gain at $f_c$ is −3 dB for every order N.",
    "The **Chebyshev** filter lets the gain ripple in the pass band, here by 1 dB, and falls faster beyond it: $|H|^2 = 1/(1 + \\varepsilon^2 T_N^2(\\Omega))$. Its gain at $f_c$ is −1 dB.",
  ],
  tools: [
    [
      "Filter designer",
      "Butterworth, or Chebyshev type I with 1 dB ripple; order 1 to 8",
    ],
    ["Sampling rate", "8 kHz"],
    ["FIR filter for comparison", "Hamming window, 51 taps, same fc"],
    ["Displays", "Gain, and poles and zeros in the z-plane"],
  ],
  controls: [
    {
      kind: "choice",
      id: "kind",
      label: "Type",
      options: [
        ["butterworth", "Butterworth"],
        ["chebyshev", "Chebyshev, 1 dB ripple"],
      ],
      value: "butterworth",
    },
    {
      kind: "range",
      id: "order",
      label: "Order N",
      min: 1,
      max: 8,
      step: 1,
      value: 2,
    },
    {
      kind: "range",
      id: "fc",
      label: "Cut-off fc",
      min: 200,
      max: 1800,
      step: 100,
      unit: "Hz",
      value: 800,
    },
  ],
  compute: (v) => {
    const order = Number(v.order);
    const fc = Number(v.fc);
    const filter = iirDesign(v.kind as Prototype, order, fc / FS, RIPPLE);
    const fir = firDesign("lowpass", 51, "hamming", fc / FS);
    const gain = (f: number) => dB(iirGain(filter, f / FS));
    const radius = Math.max(...filter.poles.map(abs));
    return {
      views: [
        {
          kind: "plot",
          title: "Gain",
          height: 260,
          x: { label: "frequency (Hz)", min: 0, max: FS / 2 },
          y: { label: "gain (dB)", min: -100, max: 10 },
          marks: [{ axis: "x", value: fc, label: `fc = ${fc} Hz` }],
          series: [
            curve("IIR", (f) => Math.max(-100, gain(f)), 0, FS / 2, 600),
            curve(
              "FIR, 51 taps",
              (f) => Math.max(-100, dB(firGain(fir, f / FS))),
              0,
              FS / 2,
              600,
            ),
          ],
        },
        {
          kind: "plot",
          title: "Poles and zeros in the z-plane",
          height: 336,
          x: { label: "real part", min: -2.2, max: 2.2 },
          y: { label: "imaginary part", min: -1.1, max: 1.1 },
          series: [
            {
              name: "unit circle",
              color: 1,
              points: range(121).map((i): Point => [
                Math.cos((i * Math.PI) / 60),
                Math.sin((i * Math.PI) / 60),
              ]),
            },
            { name: "poles", style: "dots", color: 2, points: filter.poles },
            {
              name: `${order} zero${order > 1 ? "s" : ""} at z = −1`,
              style: "dots",
              color: 3,
              points: [[-1, 0]],
            },
          ],
        },
      ],
      readings: [
        {
          id: "atfc",
          label: "Gain at fc",
          value: gain(fc),
          unit: "dB",
          digits: 2,
        },
        {
          id: "at2",
          label: "Gain at 2fc",
          value: gain(2 * fc),
          unit: "dB",
          digits: 1,
        },
        {
          id: "zero",
          label: "Gain at 0 Hz",
          value: gain(0),
          unit: "dB",
          digits: 2,
        },
        {
          id: "radius",
          label: "Largest pole radius",
          value: radius,
          digits: 3,
        },
        { id: "stable", label: "Stable", value: radius < 1 ? "yes" : "no" },
        { id: "mult", label: "Coefficients (FIR: 51)", value: 2 * order + 1 },
      ],
    };
  },
  steps: [
    {
      label: "Second-order Butterworth",
      body: "Design N = 2 with fc = 800 Hz. The gain is 0 dB at 0 Hz and −3.01 dB at fc. One octave higher, at 1600 Hz, it is −14.1 dB. An analog filter would have −12.3 dB: the bent frequency scale makes the digital one a little steeper.",
      set: { kind: "butterworth", order: 2, fc: 800 },
      expect: {
        atfc: [-3.01, 0.01],
        at2: [-14.15, 0.05],
        zero: [0, 0.001],
        stable: "yes",
        mult: 5,
      },
    },
    {
      label: "Raise the order",
      body: "Set N = 5. The gain at fc is still −3 dB, but at 1600 Hz it is −35 dB. The poles have moved closer to the unit circle.",
      set: { order: 5 },
      expect: {
        atfc: [-3.01, 0.01],
        at2: [-34.95, 0.05],
        radius: [0.832, 0.002],
        stable: "yes",
        mult: 11,
      },
    },
    {
      label: "Change to Chebyshev",
      body: "Keep N = 5 and choose Chebyshev. The gain now ripples by 1 dB below fc and is −1 dB at fc. At 1600 Hz it is −50.8 dB, about 16 dB lower than the Butterworth filter of the same order.",
      set: { kind: "chebyshev" },
      expect: { atfc: [-1, 0.01], at2: [-50.8, 0.05], radius: [0.949, 0.002] },
    },
    {
      label: "Look at an even order",
      body: "Set N = 4. The ripple of an even-order Chebyshev filter starts at its lowest point, so the gain at 0 Hz is −1 dB. For odd orders it is 0 dB.",
      set: { order: 4 },
      expect: { zero: [-1, 0.01], at2: [-38.27, 0.05], stable: "yes" },
    },
    {
      label: "Lower the cut-off",
      body: "Set fc = 200 Hz. The poles crowd together near z = 1, and the largest radius is 0.98. The filter is stable, but coefficients rounded to a few bits could now push a pole outside the circle.",
      set: { fc: 200 },
      expect: { radius: [0.979, 0.003], stable: "yes" },
    },
  ],
  observations: {
    paragraphs: [
      "fc = 800 Hz, fs = 8 kHz. In the plot the FIR filter is steeper than all of these, but it needs 51 coefficients where a fifth-order IIR filter needs 11.",
    ],
    table: {
      headers: ["Filter", "Gain at fc", "Gain at 2fc", "Largest pole radius"],
      rows: [
        ["Butterworth, N = 2", "−3.01 dB", "−14.1 dB", "0.642"],
        ["Butterworth, N = 5", "−3.01 dB", "−34.9 dB", "0.832"],
        ["Chebyshev, N = 4", "−1.00 dB", "−38.3 dB", "0.921"],
        ["Chebyshev, N = 5", "−1.00 dB", "−50.8 dB", "0.949"],
      ],
    },
  },
  conclusion: [
    "Feedback gives a steep filter with few coefficients. For the same order the Chebyshev filter falls faster than the Butterworth filter, at the cost of ripple in the pass band.",
    "The sharper the filter, the closer its poles are to the unit circle. Unlike an FIR filter it does not delay all frequencies equally.",
  ],
});
