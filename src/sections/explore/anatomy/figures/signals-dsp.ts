// Signals & DSP — a low-pass filter as two rows of sample columns. The back
// row is the input, a slow sine with a fast one on top. The front row is the
// output of a five-point average, computed from the row behind it.

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  ruler,
  setSolid,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const N = 20;
const TAPS = 5;
const PITCH = 9;
const RATE = 9; // samples per second

type State = { t: number; on: boolean };

/** The ripple has five samples to a cycle, so the average removes it. */
const input = (n: number) =>
  17 +
  9 * Math.sin((2 * Math.PI * n) / 20) +
  4.5 * Math.sin((2 * Math.PI * n) / TAPS + 0.6);
const output = (n: number) => {
  let sum = 0;
  for (let i = 0; i < TAPS; i++) sum += input(n - i);
  return sum / TAPS;
};

export default function signalsDsp(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 34));
  const s = new Sketch(P);
  const X0 = -(N * PITCH) / 2;
  const rows = [
    { name: "in", y: -20, value: input },
    { name: "out", y: 6, value: output },
  ];

  bench(s, plate);
  ruler(s, { x: X0, y: 27, w: 120, d: 6, r: 1 });
  labelPlate(s, { x: 70, y: 24, w: 32, d: 11, r: 1 });

  const column = (i: number, y: number, h: number) =>
    k.slabOf(
      { x: X0 + i * PITCH + 1.5, y, w: 6, d: 6, r: 1 },
      2,
      Math.max(h, 0.5),
      P,
      2,
      0.3,
    );
  for (const row of rows) {
    s.slab(
      { x: X0 - 3, y: row.y - 4, w: N * PITCH + 6, d: 14, r: 2 },
      0,
      2,
      { tone: "lo" },
      0.3,
    );
    // far to near along x, so that nearer columns cover the others
    const order = s
      .byDepth(Array.from({ length: N }, (_, i) => [X0 + i * PITCH, row.y]))
      .map(([x]) => Math.round((x - X0) / PITCH));
    for (const i of order)
      s.liveSolid(`${row.name}-${i}`, column(i, row.y, row.value(i)), {
        tone: row.name === "out" ? "hi" : "mid",
        crease: "lo",
        lit: row.name === "out",
      });
  }

  return {
    title: "Averaging filter",
    hint: "Hover to run",
    label:
      "Two rows of sample columns on a bench. The back row shows a slow wave with a fast ripple, the front row the same wave after a five-point average, without the ripple.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false }),
    step(st, dt, on, calm) {
      st.on = on;
      st.t = on && !calm ? st.t + dt : 0;
      return on && !calm;
    },
    draw(st, find) {
      const shift = st.t * RATE;
      for (const row of rows)
        for (let i = 0; i < N; i++)
          setSolid(
            find(`${row.name}-${i}`),
            column(i, row.y, row.value(i + shift)),
          );
    },
    readout: (st) =>
      st.on ? "y[n] = (x[n] + … + x[n−4]) / 5" : "FIR · 5 taps",
  };
}
