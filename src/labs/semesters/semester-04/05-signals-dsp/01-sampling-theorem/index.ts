import { modelLab } from "@/labs/model/model-lab";
import { aliasOf, range } from "@/labs/model/signals";
import { type Point } from "@/labs/model/types";
import { curve } from "@/labs/model/views";

const WINDOW = 0.005; // s
const BAND = 8000; // Hz shown in the spectrum

export const samplingTheoremLab = modelLab({
  id: "sampling-theorem",
  title: "Sampling Theorem and Undersampling",
  description:
    "Sample a sine at different rates and rebuild it. Above twice its frequency it comes back unchanged; below that it returns as a lower, false frequency.",
  tags: ["sampling", "nyquist", "aliasing", "undersampling", "reconstruction"],
  aim: "To sample a sine wave above, at and below the Nyquist rate, and to find the frequency that comes out of the reconstruction filter each time.",
  theory: [
    "Sampling keeps the value of a signal every $T_s = 1/f_s$ seconds. The **sampling theorem** says that a signal with no content at or above $f_{max}$ can be rebuilt exactly from its samples if $$f_s \\ge 2 f_{max}$$ The limit $2f_{max}$ is the Nyquist rate.",
    "In the frequency domain, sampling repeats the spectrum around every multiple of $f_s$. A sine of frequency $f$ then has copies at $k f_s \\pm f$. The reconstruction filter passes only $0$ to $f_s/2$.",
    "If $f_s$ is too low, a copy falls inside that band and the filter passes it. The sine comes out at the **alias** frequency $$f_a = |f - k f_s|, \\qquad k = \\text{the whole number nearest } f/f_s$$",
    "The samples cannot tell the two sines apart: both pass through every sample point. For this reason an anti-aliasing filter is placed before the sampler, not after it.",
  ],
  tools: [
    ["Sine source", "100 Hz to 3 kHz, 1 V peak"],
    ["Ideal sampler", "Sampling rate 1 kHz to 8 kHz"],
    ["Reconstruction filter", "Ideal low-pass filter that cuts at fs / 2"],
    ["Displays", "Time from 0 to 5 ms, and spectrum up to 8 kHz"],
  ],
  controls: [
    {
      kind: "range",
      id: "f",
      label: "Signal frequency f",
      min: 100,
      max: 3000,
      step: 100,
      unit: "Hz",
      value: 500,
    },
    {
      kind: "range",
      id: "fs",
      label: "Sampling rate fs",
      min: 1000,
      max: 8000,
      step: 100,
      unit: "Hz",
      value: 8000,
    },
  ],
  compute: (v) => {
    const f = Number(v.f);
    const fs = Number(v.fs);
    const k = Math.round(f / fs);
    const alias = aliasOf(f, fs);
    const lost = 2 * alias === fs; // every sample falls on a zero crossing
    const w = 2 * Math.PI;
    const samples = range(Math.floor(WINDOW * fs + 1e-9) + 1).map(
      (n): Point => [(1000 * n) / fs, Math.sin((w * f * n) / fs)],
    );
    const lines = (from: number) =>
      range(Math.ceil((BAND + f) / fs) + 1)
        .flatMap((m) => [m * fs - f, m * fs + f])
        .filter((x) => x >= from && x <= BAND);
    const images = [...new Set(lines(0))].filter((x) => x !== f);
    return {
      views: [
        {
          kind: "plot",
          title: "Signal, samples and what the filter gives back",
          x: { label: "time (ms)", min: 0, max: 5 },
          y: { label: "volts", min: -1.2, max: 1.2 },
          series: [
            curve("signal", (t) => Math.sin((w * f * t) / 1000), 0, 5, 700),
            curve(
              "rebuilt",
              (t) => (lost ? 0 : Math.sin((w * (f - k * fs) * t) / 1000)),
              0,
              5,
              700,
            ),
            { name: "samples", style: "dots", points: samples },
          ],
        },
        {
          kind: "plot",
          title: "Spectrum after sampling",
          height: 180,
          x: { label: "frequency (Hz)", min: 0, max: BAND },
          y: { label: "line height", min: 0, max: 1.2 },
          marks: [{ axis: "x", value: fs / 2, label: `fs/2 = ${fs / 2} Hz` }],
          series: [
            { name: "signal", style: "stem", points: [[f, 1]] },
            {
              name: "copies made by sampling",
              style: "stem",
              points: images.length
                ? images.map((x): Point => [x, 1])
                : [[0, 0]],
            },
          ],
        },
      ],
      readings: [
        { id: "nyquist", label: "Nyquist rate 2f", value: 2 * f, unit: "Hz" },
        { id: "ratio", label: "Samples per cycle", value: fs / f },
        {
          id: "out",
          label: "Rebuilt frequency",
          value: lost ? "none" : alias,
          unit: "Hz",
        },
        {
          id: "verdict",
          label: "Result",
          value: lost
            ? "every sample is 0"
            : fs > 2 * f
              ? "rebuilt correctly"
              : "aliased",
        },
      ],
    };
  },
  steps: [
    {
      label: "Sample well above the Nyquist rate",
      body: "The signal is 500 Hz and the sampling rate is 8 kHz, 16 samples in each cycle. The rebuilt curve lies on the signal. In the spectrum the nearest copy is at 7.5 kHz, far above fs/2.",
      set: { f: 500, fs: 8000 },
      expect: { ratio: 16, out: 500, verdict: "rebuilt correctly" },
    },
    {
      label: "Come close to the limit",
      body: "Lower the rate to 1200 Hz. There are only 2.4 samples per cycle, and the samples alone look nothing like a sine. The ideal filter still gives back 500 Hz, because the nearest copy, at 700 Hz, is above fs/2 = 600 Hz.",
      set: { fs: 1200 },
      expect: {
        nyquist: 1000,
        ratio: 2.4,
        out: 500,
        verdict: "rebuilt correctly",
      },
    },
    {
      label: "Sample exactly at 2f",
      body: "Set the rate to 1000 Hz. Every sample falls on a zero crossing, so all samples are 0 and the signal is lost. With another phase the samples would not be zero, but the amplitude would still be wrong. The rate must be above 2f, not equal to it.",
      set: { fs: 1000 },
      expect: { ratio: 2, out: "none", verdict: "every sample is 0" },
    },
    {
      label: "Undersample",
      body: "Set the signal to 1800 Hz and the rate to 2000 Hz. The Nyquist rate is 3600 Hz, so this is too slow. A copy falls at 2000 − 1800 = 200 Hz, below fs/2, and the filter gives a 200 Hz sine. Check in the plot that it passes through every sample.",
      set: { f: 1800, fs: 2000 },
      expect: { nyquist: 3600, out: 200, verdict: "aliased" },
    },
    {
      label: "Fold the frequency back",
      body: "Keep the rate at 2000 Hz and raise the signal to 2600 Hz. The nearest multiple of fs is 2000 Hz, so the alias is at 600 Hz. Move the signal slider slowly: the output rises to 1000 Hz, falls to 0 and rises again.",
      set: { f: 2600 },
      expect: { out: 600, verdict: "aliased" },
    },
  ],
  observations: {
    paragraphs: ["The output is correct in the first two rows only."],
    table: {
      headers: ["f (Hz)", "fs (Hz)", "fs / f", "Rebuilt frequency (Hz)"],
      rows: [
        ["500", "8000", "16", "500"],
        ["500", "1200", "2.4", "500"],
        ["500", "1000", "2", "lost"],
        ["1800", "2000", "1.11", "200"],
        ["2600", "2000", "0.77", "600"],
      ],
    },
  },
  conclusion: [
    "A sine is rebuilt exactly when the sampling rate is above twice its frequency, even with fewer than three samples per cycle.",
    "Below that rate it comes back at the alias frequency |f − k·fs|. Nothing done after sampling can remove the error, so the signal must be band-limited first.",
  ],
});
