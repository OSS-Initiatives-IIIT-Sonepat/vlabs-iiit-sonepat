import { modelLab } from "@/labs/model/model-lab";
import { quantize, sqnr } from "@/labs/model/signals";
import { curve } from "@/labs/model/views";

const SPAN = 2; // cycles shown

export const quantizationLab = modelLab({
  id: "quantization",
  title: "Quantization of a Signal",
  description:
    "Round a sine to 2ᴺ levels and measure the error. Each added bit halves the step and raises the signal-to-noise ratio by 6 dB.",
  tags: ["quantization", "pcm", "sqnr", "adc", "resolution", "noise"],
  aim: "To quantize a sine wave with 1 to 12 bits, and to measure how the step size, the error and the signal-to-quantization-noise ratio (SQNR) change.",
  theory: [
    "Sampling makes time discrete; **quantization** makes the amplitude discrete. An N-bit quantizer divides its input range into $2^N$ equal steps and replaces each sample by the middle of its step.",
    "For an input range of −1 V to +1 V the step is $$\\Delta = \\frac{2}{2^N}$$ and the error is never more than $\\Delta/2$. When there are many steps the error is spread evenly over that range, and its power is $\\Delta^2/12$.",
    "A sine of amplitude $A$ has the power $A^2/2$. The ratio of the two powers is $$\\text{SQNR} = 6.02\\,N + 1.76 + 20\\log_{10} A \\ \\text{dB}$$ with A in volts for this 1 V range. One more bit adds 6 dB. Halving the input takes 6 dB away.",
  ],
  tools: [
    ["Sine source", "Amplitude 0.05 V to 1 V"],
    ["Uniform quantizer", "1 to 12 bits, input range ±1 V"],
    ["Displays", "Signal with its quantized copy, and the error"],
    ["SQNR meter", "Averages over 8192 samples"],
  ],
  controls: [
    {
      kind: "range",
      id: "bits",
      label: "Bits N",
      min: 1,
      max: 12,
      step: 1,
      value: 2,
    },
    {
      kind: "range",
      id: "a",
      label: "Amplitude A",
      min: 0.05,
      max: 1,
      step: 0.05,
      unit: "V",
      value: 1,
    },
  ],
  compute: (v) => {
    const bits = Number(v.bits);
    const a = Number(v.a);
    const step = 2 / 2 ** bits;
    const x = (t: number) => a * Math.sin(2 * Math.PI * t);
    const q = (t: number) => quantize(x(t), bits);
    const limit = +(step * 0.6).toPrecision(3);
    return {
      views: [
        {
          kind: "plot",
          title: "Signal and quantized signal",
          x: { label: "cycles", min: 0, max: SPAN },
          y: { label: "volts", min: -1.1, max: 1.1 },
          series: [
            curve("signal", x, 0, SPAN, 900),
            curve("quantized", q, 0, SPAN, 900),
          ],
        },
        {
          kind: "plot",
          title: "Error: quantized − signal",
          height: 180,
          x: { label: "cycles", min: 0, max: SPAN },
          y: { label: "volts", min: -limit, max: limit },
          series: [curve("error", (t) => q(t) - x(t), 0, SPAN, 900)],
        },
      ],
      readings: [
        { id: "levels", label: "Levels", value: 2 ** bits },
        { id: "step", label: "Step Δ", value: step * 1000, unit: "mV" },
        {
          id: "worst",
          label: "Largest error Δ/2",
          value: step * 500,
          unit: "mV",
        },
        {
          id: "sqnr",
          label: "SQNR, measured",
          value: sqnr(a, bits),
          unit: "dB",
          digits: 1,
        },
        {
          id: "rule",
          label: "SQNR, formula",
          value: 6.02 * bits + 1.76 + 20 * Math.log10(a),
          unit: "dB",
          digits: 1,
        },
      ],
    };
  },
  steps: [
    {
      label: "Start with 2 bits",
      body: "With N = 2 there are 4 levels, 0.5 V apart. The quantized signal is a coarse staircase and the error reaches 0.25 V. The error follows the signal closely, so the formula is only roughly right here.",
      set: { bits: 2, a: 1 },
      expect: { levels: 4, step: 500, worst: 250, rule: 13.8 },
    },
    {
      label: "Use 3 bits",
      body: "Add one bit. The levels double to 8 and the step halves to 250 mV. The measured SQNR is now about 19 dB.",
      set: { bits: 3 },
      expect: { levels: 8, step: 250, sqnr: [19, 0.6], rule: 19.82 },
    },
    {
      label: "Use 8 bits",
      body: "With 256 levels the staircase can no longer be seen, and the error looks like noise of at most 3.9 mV. The measured SQNR agrees with the formula, 49.9 dB, within 0.2 dB.",
      set: { bits: 8 },
      expect: {
        levels: 256,
        step: 7.8125,
        worst: 3.906,
        sqnr: [49.9, 0.2],
        rule: 49.92,
      },
    },
    {
      label: "Turn the signal down",
      body: "Keep 8 bits and reduce the amplitude to 0.1 V, ten times less. The error keeps its size while the signal shrinks, so the SQNR falls by about 20 dB, to 30 dB.",
      set: { a: 0.1 },
      expect: { rule: 29.92, sqnr: [30, 0.7] },
    },
    {
      label: "Recover it with more bits",
      body: "Twelve bits add 4 × 6 = 24 dB. The weak signal now has about 54 dB, better than the full signal had with 8 bits.",
      set: { bits: 12 },
      expect: { levels: 4096, rule: 54, sqnr: [54, 0.3] },
    },
  ],
  observations: {
    paragraphs: [
      "SQNR for a full-range sine, A = 1 V, by the formula. Compare each row with the measured value.",
    ],
    table: {
      headers: ["Bits", "Levels", "Step (mV)", "SQNR (dB)"],
      rows: [
        ["2", "4", "500", "13.8"],
        ["3", "8", "250", "19.8"],
        ["8", "256", "7.81", "49.9"],
        ["12", "4096", "0.488", "74.0"],
      ],
    },
  },
  conclusion: [
    "Every added bit halves the step and raises the SQNR by about 6 dB.",
    "A uniform quantizer serves a weak signal badly: the error stays the same while the signal shrinks. Companding, the next lab, corrects this.",
  ],
});
