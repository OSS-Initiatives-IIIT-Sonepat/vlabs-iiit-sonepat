import { modelLab } from "@/labs/model/model-lab";
import { compress, type Law, range, sqnr } from "@/labs/model/signals";
import { type Point } from "@/labs/model/types";
import { curve } from "@/labs/model/views";

const LAWS: readonly [Law, string][] = [
  ["none", "uniform"],
  ["mu", "µ-law, µ = 255"],
  ["a", "A-law, A = 87.6"],
];
const level = (db: number) => 10 ** (db / 20);
const cache = new Map<number, Point[][]>();
/** SQNR against input level for the three laws; slow enough to keep. */
function sweep(bits: number): Point[][] {
  if (!cache.has(bits))
    cache.set(
      bits,
      LAWS.map(([law]) =>
        range(21).map((i): Point => [
          i * 3 - 60,
          sqnr(level(i * 3 - 60), bits, law),
        ]),
      ),
    );
  return cache.get(bits)!;
}

export const compandingLab = modelLab({
  id: "companding",
  title: "Companding: µ-law and A-law",
  description:
    "Compress a signal before the quantizer and expand it after. An 8-bit telephone channel then keeps about 34 dB SQNR for loud and quiet speech alike.",
  tags: ["companding", "mu-law", "a-law", "pcm", "non-uniform quantization"],
  aim: "To compare uniform, µ-law and A-law quantization over a 60 dB range of input levels.",
  theory: [
    "Speech is quiet most of the time. A uniform quantizer gives a quiet sound only a few steps, so its SQNR is poor. **Companding** (compressing and expanding) gives small values more steps and large values fewer.",
    "The compressor bends the signal before a uniform quantizer. With $|x| \\le 1$, the µ-law used in North America and Japan is $$y = \\operatorname{sgn}(x)\\,\\frac{\\ln(1 + \\mu|x|)}{\\ln(1 + \\mu)}, \\qquad \\mu = 255$$",
    "The A-law used in Europe and India is a straight line near zero and a logarithm above $|x| = 1/A$: $$y = \\operatorname{sgn}(x)\\,\\frac{A|x|}{1 + \\ln A}\\ \\text{ or }\\ \\operatorname{sgn}(x)\\,\\frac{1 + \\ln(A|x|)}{1 + \\ln A}, \\qquad A = 87.6$$ The expander applies the inverse curve after the quantizer.",
    "Where the curve is logarithmic the step grows in proportion to the signal. The ratio of signal to error then stays constant over a wide range of levels.",
  ],
  tools: [
    ["Sine source", "Level 0 dB (1 V, full range) down to −60 dB (1 mV)"],
    ["Compressor and expander", "None, µ-law or A-law"],
    ["Uniform quantizer", "4 to 12 bits, input range ±1 V"],
    ["SQNR meter", "Averages over 8192 samples"],
  ],
  controls: [
    {
      kind: "choice",
      id: "law",
      label: "Compressor",
      options: LAWS,
      value: "none",
    },
    {
      kind: "range",
      id: "db",
      label: "Input level",
      min: -60,
      max: 0,
      step: 1,
      unit: "dB",
      value: 0,
    },
    {
      kind: "range",
      id: "bits",
      label: "Bits",
      min: 4,
      max: 12,
      step: 1,
      value: 8,
    },
  ],
  compute: (v) => {
    const law = v.law as Law;
    const db = Number(v.db);
    const bits = Number(v.bits);
    const all = sweep(bits);
    const at = (which: Law) => sqnr(level(db), bits, which);
    return {
      views: [
        {
          kind: "plot",
          title: "SQNR against input level",
          x: { label: "input level (dB)", min: -60, max: 0 },
          y: { label: "SQNR (dB)", min: -40, max: 80 },
          marks: [
            { axis: "x", value: db, label: `input ${db} dB`.replace("-", "−") },
          ],
          series: LAWS.map(([, name], i) => ({ name, points: all[i] })),
        },
        {
          kind: "plot",
          title: "Compressor curve in use",
          height: 200,
          x: { label: "input x", min: -1, max: 1 },
          y: { label: "output y", min: -1, max: 1 },
          series: [
            {
              ...curve("compressor", (x) => compress(x, law), -1, 1, 401),
              color:
                LAWS.findIndex(([l]) => l === law) === 1
                  ? 2
                  : law === "a"
                    ? 3
                    : 1,
            },
          ],
        },
      ],
      readings: [
        {
          id: "volts",
          label: "Amplitude",
          value: level(db) * 1000,
          unit: "mV",
        },
        {
          id: "out",
          label: "Compressed to",
          value: compress(level(db), law) * 1000,
          unit: "mV",
        },
        {
          id: "sqnr",
          label: "SQNR, chosen law",
          value: at(law),
          unit: "dB",
          digits: 1,
        },
        {
          id: "gain",
          label: "Better than uniform by",
          value: at(law) - at("none"),
          unit: "dB",
          digits: 1,
        },
      ],
    };
  },
  steps: [
    {
      label: "Uniform quantizer, loud signal",
      body: "With no compressor and a full-range signal, 8 bits give an SQNR of 49.8 dB.",
      set: { law: "none", db: 0, bits: 8 },
      expect: { volts: 1000, sqnr: [49.8, 0.3], gain: 0 },
    },
    {
      label: "Uniform quantizer, quiet signal",
      body: "Lower the input to −40 dB, 10 mV. It is only a little larger than one step of 7.8 mV, and the SQNR falls to 9 dB. Speech would be hard to follow.",
      set: { db: -40 },
      expect: { volts: 10, out: 10, sqnr: [9.3, 0.5] },
    },
    {
      label: "Switch on µ-law",
      body: "Choose the µ-law. The compressor lifts 10 mV to 228 mV before the quantizer, so the signal covers many more steps. The SQNR rises to 34 dB, about 25 dB better.",
      set: { law: "mu" },
      expect: { out: 228.5, sqnr: [34, 0.5], gain: [24.7, 0.7] },
    },
    {
      label: "Compare with A-law",
      body: "The A-law gives nearly the same 34 dB at this level. Near zero its curve is a straight line, so at −60 dB it is weaker than the µ-law.",
      set: { law: "a" },
      expect: { sqnr: [34.2, 0.5] },
    },
    {
      label: "Return to a loud signal",
      body: "Set µ-law and 0 dB. The SQNR is 37 dB, less than the 49.8 dB of the uniform quantizer. That is the price: large values get wider steps. In the plot the two companded curves are nearly flat, and the uniform one is a steep line.",
      set: { law: "mu", db: 0 },
      expect: { out: 1000, sqnr: [37.4, 0.4], gain: [-12.4, 0.6] },
    },
  ],
  observations: {
    paragraphs: [
      "SQNR with 8 bits. Over 40 dB of input the uniform quantizer loses 40 dB and the µ-law about 3 dB.",
    ],
    table: {
      headers: ["Input level", "Uniform", "µ-law", "A-law"],
      rows: [
        ["0 dB", "49.8 dB", "37.4 dB", "37.6 dB"],
        ["−40 dB", "9.3 dB", "34.0 dB", "34.2 dB"],
      ],
    },
  },
  conclusion: [
    "A companded 8-bit channel keeps its SQNR nearly constant over a wide range of levels, while that of a uniform one falls 1 dB for every dB of input.",
    "It would take about 12 uniform bits to serve quiet speech as well. This is why digital telephony sends 8 companded bits at 8000 samples per second, 64 kbit/s.",
  ],
});
