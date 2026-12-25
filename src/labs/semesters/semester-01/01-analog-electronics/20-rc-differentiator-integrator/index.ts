import { benchLab } from "@/labs/experiments/bench-lab";
import {
  capacitor,
  generator,
  resistor,
  scope,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, probe, sym } from "@/labs/schematics/draw";

/*
 * Square wave ±1 V, 1 kHz (half period 0.5 ms).
 *   High-pass, R = 10 kΩ: spikes 2·2/(1 + e^(−0.5 ms/τ)); 10 nF 3.97 V, 0.1 µF 2.49 V
 *   Low-pass:  2·tanh(0.25 ms/τ); 0.1 µF 0.490 V, 10 nF 1.97 V
 */
export const rcDifferentiatorIntegratorLab = benchLab({
  id: "rc-differentiator-integrator",
  title: "RC Differentiator and Integrator",
  description:
    "A square wave through an RC pair becomes spikes or a triangle. Change the capacitor and see when the circuit really differentiates or integrates.",
  tags: [
    "rc circuit",
    "differentiator",
    "integrator",
    "time constant",
    "wave shaping",
  ],
  aim: "To study the response of RC circuits to a square wave, and to find how the time constant decides whether the circuit differentiates, integrates or just passes the wave.",
  theory: [
    "In a series RC circuit the output is taken either across R or across C. The product $\\tau = RC$ is the time constant: a sudden change dies out to 37% after one τ and is over after about five.",
    "Differentiator: output across R. The current is $C\\,dV_C/dt$. If τ is much shorter than the half period, nearly all of the input is across C, and $$\\boxed{v_o \\approx RC\\,\\frac{dv_i}{dt}}$$ A square wave gives a short spike at every edge. The spike is as high as the full step of the input (2 V for a wave of ±1 V).",
    "Integrator: output across C. If τ is much longer than the half period, nearly all of the input is across R, so the current is $v_i/R$ and $$\\boxed{v_o \\approx \\frac{1}{RC}\\int v_i\\,dt}$$ A square wave gives a triangle.",
    "Exactly, for a square wave of ±V and period T, the integrator output swings by $2V\\tanh(T/4\\tau)$ and the differentiator output by $4V/(1 + e^{-T/2\\tau})$. With R = 10 kΩ, C = 10 nF gives τ = 0.1 ms and C = 0.1 µF gives τ = 1 ms. The half period at 1 kHz is 0.5 ms, so the first suits the differentiator and the second the integrator.",
  ],
  apparatus: [
    ["Function generator", "Square and sine wave, 1 kHz. Quantity: 1"],
    ["Oscilloscope", "20 MHz, one channel used. Quantity: 1"],
    ["Resistor", "10 kΩ, 1/4 W, ±5%. Quantity: 1"],
    ["Capacitors", "10 nF and 0.1 µF. Quantity: 1 each"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  parts: {
    fg: { params: { waveform: "square", resistance: 1 } },
    fg2: { params: { waveform: "square", resistance: 1 } },
    cro: { params: { timePerDiv: 0.0002 } },
  },
  drawing: {
    width: 400,
    height: 250,
    caption: "Output across R: differentiator. Across C: integrator.",
    elements: [
      sym("acsource", "fg", 80, 140, 0, "vi", "±1 V"),
      line(80, 110, 80, 80, 140, 80),
      sym("capacitor", "c1", 160, 80, 0, "C", "10 nF"),
      line(180, 80, 320, 80),
      sym("resistor", "r1", 240, 140, 90, "R", "10 kΩ"),
      line(240, 80, 240, 110),
      line(80, 170, 80, 200, 240, 200, 240, 170),
      gnd(160, 200),
      probe("cro", 320, 80, "vo"),
    ],
    swaps: [
      sym("capacitor", "c2", 160, 80, 0, "C", "0.1 µF"),
      sym("acsource", "fg2", 80, 140, 0, "vi", "±1 V"),
      sym("resistor", "r2", 160, 80, 0, "R", "10 kΩ"),
      sym("capacitor", "c3", 240, 140, 90, "C", "0.1 µF"),
      line(240, 80, 240, 120),
      line(240, 160, 240, 200),
      sym("capacitor", "c4", 240, 140, 90, "C", "10 nF"),
    ],
  },
  steps: [
    {
      label: "Build the differentiator.",
      body: "Insert C = 10 nF in row b between columns 5 and 6, and R = 10 kΩ in row c from column 6 to column 9. Take column 9 to the ground rail. Connect the generator to column 5 and the oscilloscope to column 6.",
      add: [
        capacitor("c1", 0.01, "b5"),
        resistor("r1", 10000, "c6"),
        wire("w_r", "r1.p2", "-9", "black"),
        generator("fg", "a5", "-3"),
        scope("cro", "d6", "-12"),
      ],
      highlight: "r1",
      title: "Differentiator: Output across R",
      caption: "τ = 10 kΩ × 10 nF = 0.1 ms",
    },
    {
      label: "Apply a square wave.",
      body: "Set the generator to a square wave of ±1 V (2 V peak to peak) at 1 kHz. The output is a train of sharp spikes, +2 V at each rising edge and −2 V at each falling edge: about 3.9 V peak to peak, twice the input.",
      set: { fg: { frequency: 1000, amplitude: 1 } },
      highlight: "cro",
      title: "Spikes at Every Edge",
      caption: "τ = 0.1 ms, half period = 0.5 ms",
      expect: { cro: [3.9, 0.12], "cro.frequency": 1000 },
    },
    {
      label: "Make the time constant too long.",
      body: "Replace C by 0.1 µF, so that τ = 1 ms. The output is now a square wave with sloping tops, about 2.5 V peak to peak. The circuit no longer differentiates: it is a coupling circuit that blocks DC.",
      drop: ["c1"],
      add: [capacitor("c2", 0.1, "b5")],
      highlight: "c2",
      title: "τ Too Long for a Differentiator",
      caption: "τ = 1 ms: the tops only droop",
      expect: { cro: [2.49, 0.05] },
    },
    {
      label: "Build the integrator.",
      body: "Exchange the two parts: R from column 3 to column 6 in row b, C = 0.1 µF between columns 6 and 7 in row c, with column 7 to ground. Move the generator to column 3. The output is now across C.",
      drop: ["c2", "r1", "w_r", "fg"],
      add: [
        resistor("r2", 10000, "b3"),
        capacitor("c3", 0.1, "c6"),
        wire("w_c", "c3.p2", "-8", "black"),
        generator("fg2", "a3", "-3"),
      ],
      set: { fg2: { frequency: 1000, amplitude: 1 } },
      highlight: "c3",
      title: "Integrator: Output across C",
      caption: "τ = 10 kΩ × 0.1 µF = 1 ms",
      expect: { cro: [0.49, 0.015], "cro.frequency": 1000 },
    },
    {
      label: "Make the time constant too short.",
      body: "Replace C by 10 nF, so that τ = 0.1 ms. The capacitor has time to charge almost fully in each half period, and the output is a square wave with rounded corners, 1.97 V peak to peak. This is not an integral.",
      drop: ["c3"],
      add: [capacitor("c4", 0.01, "c6")],
      highlight: "c4",
      title: "τ Too Short for an Integrator",
      caption: "τ = 0.1 ms: C charges fully",
      expect: { cro: [1.973, 0.03] },
    },
    {
      label: "Apply a sine wave to the integrator.",
      body: "Put the 0.1 µF capacitor back and set the generator to a sine wave of the same size. The output is a sine wave too, 0.314 V peak to peak, and lags by almost 90°: the integral of a sine is a cosine. Only its size and phase change, not its shape.",
      drop: ["c4"],
      add: [capacitor("c3", 0.1, "c6")],
      set: { fg2: { waveform: "sine" } },
      highlight: "fg2",
      title: "A Sine Stays a Sine",
      caption: "2 V / √(1 + (2πfRC)²) = 0.314 V",
      expect: { cro: [0.314, 0.012] },
    },
  ],
  observations: {
    paragraphs: ["Input: square wave, 2 V peak to peak, 1 kHz. R = 10 kΩ."],
    table: {
      headers: ["Circuit", "C", "τ", "Output (Vpp)", "Shape"],
      rows: [
        ["Output across R", "10 nF", "0.1 ms", "3.9", "Spikes: differentiates"],
        [
          "Output across R",
          "0.1 µF",
          "1 ms",
          "2.49",
          "Square with drooping tops",
        ],
        ["Output across C", "0.1 µF", "1 ms", "0.49", "Triangle: integrates"],
        [
          "Output across C",
          "10 nF",
          "0.1 ms",
          "1.97",
          "Square with round corners",
        ],
      ],
    },
  },
  conclusion: [
    "The same resistor and capacitor gave spikes, a triangle or a distorted square wave, depending on where the output was taken and on the time constant.",
    "An RC circuit differentiates when τ is much shorter than the half period and integrates when τ is much longer. The price is a small output in the integrator and very short pulses in the differentiator.",
  ],
});
