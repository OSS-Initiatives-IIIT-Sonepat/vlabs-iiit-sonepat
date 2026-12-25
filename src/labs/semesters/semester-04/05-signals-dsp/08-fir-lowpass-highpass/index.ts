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

export const firLowpassHighpassLab = modelLab({
  id: "fir-lowpass-highpass",
  title: "FIR Low-pass and High-pass Filters by the Window Method",
  description:
    "Cut the ideal impulse response with a window and read the gain. The window sets the stop-band attenuation, and the length sets how sharp the filter is.",
  tags: [
    "fir",
    "window method",
    "low-pass",
    "high-pass",
    "hamming",
    "digital filter",
  ],
  aim: "To design FIR low-pass and high-pass filters with four windows, and to compare their stop-band attenuation and sharpness.",
  theory: [
    "A finite impulse response (FIR) filter computes each output from the last M inputs: $$y[n] = \\sum_{k=0}^{M-1} h[k]\\,x[n-k]$$ It has no feedback, so it is always stable.",
    "An ideal low-pass filter with cut-off $f_c$ has the endless impulse response $$h_d[n] = \\frac{\\sin(2\\pi f_c n/f_s)}{\\pi n}$$ The window method keeps M samples around the centre and multiplies them by a window $w[n]$ that falls smoothly to the ends. A delay of $(M-1)/2$ samples makes the filter causal.",
    "Cutting the response off sharply (the rectangular window) leaves ripples: the stop band is only about 21 dB down, whatever M is. Smoother windows lower the ripples and widen the transition band.",
    "Usual figures for the stop band: rectangular 21 dB, Hann 44 dB, Hamming 53 dB, Blackman 74 dB. The transition width is proportional to $f_s/M$.",
    "A high-pass filter is what the low-pass filter leaves out: $h_{hp}[n] = \\delta[n - (M-1)/2] - h_{lp}[n]$. M must be odd for this, so that there is a middle sample.",
  ],
  tools: [
    ["Filter designer", "Low-pass or high-pass, 21 to 101 taps"],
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
        ["lowpass", "Low-pass"],
        ["highpass", "High-pass"],
      ],
      value: "lowpass",
    },
    {
      kind: "choice",
      id: "window",
      label: "Window",
      options: WINDOWS,
      value: "rectangular",
    },
    {
      kind: "range",
      id: "taps",
      label: "Length M",
      min: 21,
      max: 101,
      step: 2,
      value: 51,
    },
    {
      kind: "range",
      id: "fc",
      label: "Cut-off fc",
      min: 1000,
      max: 3000,
      step: 100,
      unit: "Hz",
      value: 1600,
    },
  ],
  compute: (v) => {
    const taps = Number(v.taps);
    const fc = Number(v.fc);
    const band = v.band as Band;
    const h = firDesign(band, taps, v.window as WindowName, fc / FS);
    const stop = stopbandPeak(h, fc / FS, band === "lowpass" ? 0.5 : 0);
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
            { axis: "x", value: fc, label: `fc = ${fc} Hz` },
            {
              axis: "y",
              value: -stop.attenuation,
              label: `−${stop.attenuation.toFixed(0)} dB`,
            },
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
        {
          id: "atfc",
          label: "Gain at fc",
          value: dB(firGain(h, fc / FS)),
          unit: "dB",
          digits: 1,
        },
        {
          id: "stop",
          label: "Stop-band attenuation",
          value: stop.attenuation,
          unit: "dB",
          digits: 1,
        },
        {
          id: "edge",
          label: "Stop band starts",
          value: stop.edge * FS,
          unit: "Hz",
          digits: 0,
        },
        {
          id: "width",
          label: "Beyond fc by",
          value: Math.abs(stop.edge * FS - fc),
          unit: "Hz",
          digits: 0,
        },
        {
          id: "delay",
          label: "Delay",
          value: (((taps - 1) / 2) * 1000) / FS,
          unit: "ms",
        },
      ],
    };
  },
  steps: [
    {
      label: "Cut the response off",
      body: "Design a low-pass filter with fc = 1600 Hz, 51 taps and the rectangular window. The gain falls quickly past fc, but the first ripple of the stop band is only 21 dB down. At fc the gain is −6 dB, half.",
      set: { band: "lowpass", window: "rectangular", taps: 51, fc: 1600 },
      expect: { atfc: [-6, 0.15], stop: [21, 0.5], delay: 3.125 },
    },
    {
      label: "Smooth the ends with a Hann window",
      body: "The impulse response now fades out towards both ends. The ripples drop to about 44 dB down. The stop band starts later, 250 Hz beyond fc instead of 76 Hz.",
      set: { window: "hann" },
      expect: { stop: [44, 0.6], width: [250, 6] },
    },
    {
      label: "Use the Hamming window",
      body: "This window is shaped to cancel the first ripple. The attenuation is about 54 dB for nearly the same width.",
      set: { window: "hamming" },
      expect: { stop: [53.7, 0.4], width: [266, 8] },
    },
    {
      label: "Use the Blackman window",
      body: "The attenuation reaches about 75 dB. The price is a transition about 1.7 times as wide as with the Hamming window.",
      set: { window: "blackman" },
      expect: { stop: [75, 1.2], width: [448, 8] },
    },
    {
      label: "Make the filter longer",
      body: "Raise M to 101. The attenuation hardly changes, but the transition becomes half as wide. The delay doubles to 6.25 ms, and so does the number of multiplications.",
      set: { taps: 101 },
      expect: { stop: [75, 1.2], width: [224, 8], delay: 6.25 },
    },
    {
      label: "Turn it into a high-pass filter",
      body: "Choose High-pass. All taps but the middle one change sign. The gain is the mirror picture: −6 dB at fc again, and the stop band is now below it.",
      set: { band: "highpass" },
      expect: { atfc: [-6, 0.1], stop: [75, 1.2] },
    },
  ],
  observations: {
    paragraphs: ["Low-pass filter, M = 51, fc = 1600 Hz, fs = 8 kHz."],
    table: {
      headers: ["Window", "Stop band (dB)", "Stop band starts beyond fc by"],
      rows: [
        ["Rectangular", "21", "76 Hz"],
        ["Hann", "44", "250 Hz"],
        ["Hamming", "54", "266 Hz"],
        ["Blackman", "75", "448 Hz"],
      ],
    },
  },
  conclusion: [
    "The window alone decides the stop-band attenuation. The length M decides how sharp the filter is, in inverse proportion.",
    "All filters here have a symmetrical impulse response, so every frequency is delayed equally, by (M − 1)/2 samples, and the shape of a signal in the pass band is kept.",
  ],
});
