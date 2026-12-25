import { modelLab } from "@/labs/model/model-lab";
import {
  type Band,
  dB,
  firDesign,
  firGain,
  stopbandPeak,
  type WindowName,
} from "@/labs/model/signals";
import { curve, stemPlot, stems } from "@/labs/model/views";

const FS = 8000;
const WINDOWS: readonly [WindowName, string][] = [
  ["rectangular", "Rectangular"],
  ["hann", "Hann"],
  ["hamming", "Hamming"],
  ["blackman", "Blackman"],
];

export const firBandpassBandstopLab = modelLab({
  id: "fir-bandpass-bandstop",
  title: "FIR Band-pass and Band-stop Filters by the Window Method",
  description:
    "Subtract two low-pass filters to pass or to remove a band of frequencies, and see when a filter is too short for the band.",
  tags: [
    "fir",
    "window method",
    "band-pass",
    "band-stop",
    "notch",
    "digital filter",
  ],
  aim: "To design FIR band-pass and band-stop filters by the window method, and to find the length needed for a given band.",
  theory: [
    "A band-pass filter from $f_1$ to $f_2$ is the difference of two ideal low-pass filters: $$h_{bp}[n] = h_{lp,f_2}[n] - h_{lp,f_1}[n]$$ A band-stop filter is what it leaves out: a single 1 at the centre minus $h_{bp}[n]$.",
    "Both are then multiplied by a window, as in the low-pass design. The window sets the attenuation in the stop band, and each edge gets a transition whose width is proportional to $f_s/M$.",
    "There are now two transitions. If the band is narrower than they are, they overlap: the gain of a band-pass filter never reaches 1, and a band-stop filter never reaches its full depth. A narrow band therefore needs a long filter.",
  ],
  tools: [
    ["Filter designer", "Band-pass or band-stop, 21 to 201 taps"],
    ["Windows", "Rectangular, Hann, Hamming, Blackman"],
    ["Sampling rate", "8 kHz"],
    ["Displays", "Impulse response, and gain from 0 to 4 kHz"],
  ],
  controls: [
    {
      kind: "choice",
      id: "band",
      label: "Filter",
      options: [
        ["bandpass", "Band-pass"],
        ["bandstop", "Band-stop"],
      ],
      value: "bandpass",
    },
    {
      kind: "choice",
      id: "window",
      label: "Window",
      options: WINDOWS,
      value: "hamming",
    },
    {
      kind: "range",
      id: "taps",
      label: "Length M",
      min: 21,
      max: 201,
      step: 2,
      value: 61,
    },
    {
      kind: "range",
      id: "f1",
      label: "Lower edge f1",
      min: 500,
      max: 2000,
      step: 50,
      unit: "Hz",
      value: 1000,
    },
    {
      kind: "range",
      id: "width",
      label: "Band width f2 − f1",
      min: 100,
      max: 1500,
      step: 50,
      unit: "Hz",
      value: 1000,
    },
  ],
  compute: (v) => {
    const f1 = Number(v.f1);
    const f2 = f1 + Number(v.width);
    const h = firDesign(
      v.band as Band,
      Number(v.taps),
      v.window as WindowName,
      f1 / FS,
      f2 / FS,
    );
    const gain = (f: number) => dB(firGain(h, f / FS));
    const mid = gain((f1 + f2) / 2);
    return {
      views: [
        stemPlot("Impulse response h[n]", [stems("h[n]", h)], "h[n]", "n", 170),
        {
          kind: "plot",
          title: "Gain",
          height: 260,
          x: { label: "frequency (Hz)", min: 0, max: FS / 2 },
          y: { label: "gain (dB)", min: -100, max: 10 },
          marks: [
            { axis: "x", value: f1, label: "f1" },
            { axis: "x", value: f2, label: "f2" },
          ],
          series: [
            curve(
              "gain",
              (f) => Math.max(-100, dB(firGain(h, f / FS))),
              0,
              FS / 2,
              800,
            ),
          ],
        },
      ],
      readings: [
        { id: "f2", label: "Upper edge f2", value: f2, unit: "Hz" },
        {
          id: "mid",
          label: "Gain in mid-band",
          value: mid,
          unit: "dB",
          digits: 1,
        },
        {
          id: "g1",
          label: "Gain at f1",
          value: gain(f1),
          unit: "dB",
          digits: 1,
        },
        {
          id: "low",
          label: "Gain at 0 Hz",
          value: gain(0),
          unit: "dB",
          digits: 1,
        },
        {
          id: "high",
          label: "Gain at 4 kHz",
          value: gain(4000),
          unit: "dB",
          digits: 1,
        },
      ],
    };
  },
  steps: [
    {
      label: "Pass a band",
      body: "Design a band-pass filter from 1000 Hz to 2000 Hz with 61 taps and the Hamming window. The mid-band gain is 0 dB and each edge is at −6 dB. Below and above the band the gain is under −50 dB.",
      set: {
        band: "bandpass",
        window: "hamming",
        taps: 61,
        f1: 1000,
        width: 1000,
      },
      expect: { f2: 2000, mid: [0, 0.05], g1: [-6, 0.1] },
    },
    {
      label: "Narrow the band",
      body: "Set the width to 100 Hz. With 61 taps each transition is several hundred hertz wide, so the two overlap. The gain in the middle is now about −8 dB, and the pass band is far wider than 100 Hz.",
      set: { width: 100 },
      expect: { f2: 1100, mid: [-8.2, 0.3] },
    },
    {
      label: "Give it more taps",
      body: "Raise M to 201. The transitions are now about 70 Hz to each side, and the gain in the middle comes up to −0.6 dB. The price is 201 multiplications for every sample.",
      set: { taps: 201 },
      expect: { mid: [-0.6, 0.1] },
    },
    {
      label: "Remove a band",
      body: "Choose Band-stop, a width of 1000 Hz and 61 taps. Now 0 Hz and 4 kHz pass with 0 dB, and mid-band is 51.5 dB down.",
      set: { band: "bandstop", width: 1000, taps: 61 },
      expect: {
        mid: [-51.5, 0.3],
        low: [0, 0.05],
        high: [0, 0.05],
        g1: [-6, 0.1],
      },
    },
    {
      label: "Try a narrow notch",
      body: "Narrow the stop band to 100 Hz with the same 61 taps. The notch nearly fills up: only about 4 dB are lost at its centre. This is why a narrow notch is usually built as an IIR filter.",
      set: { width: 100 },
      expect: { mid: [-4.3, 0.4] },
    },
  ],
  observations: {
    paragraphs: ["Hamming window, f1 = 1000 Hz, fs = 8 kHz."],
    table: {
      headers: ["Filter", "Band", "M", "Mid-band gain"],
      rows: [
        ["Band-pass", "1000 Hz", "61", "0 dB"],
        ["Band-pass", "100 Hz", "61", "−8.2 dB"],
        ["Band-pass", "100 Hz", "201", "−0.6 dB"],
        ["Band-stop", "1000 Hz", "61", "−51.5 dB"],
        ["Band-stop", "100 Hz", "61", "−4.3 dB"],
      ],
    },
  },
  conclusion: [
    "Band-pass and band-stop filters come from sums and differences of low-pass filters, with the same windows and the same −6 dB edges.",
    "The filter must be long enough for its transitions to fit inside the band. A narrow band needs many taps.",
  ],
});
