// Study of Basic Electronic Equipment and Components — a breadboard with an
// LED and a series resistor, probed by a dial multimeter. Hovering the card
// sweeps the meter through a few readings; the LED lights while the probes
// read a positive voltage.

import {
  bench,
  boundsOf,
  breadboard,
  k,
  labelPlate,
  ruler,
  screw,
  setD,
  setOn,
  Sketch,
  spring,
  terminal,
  view,
  wire,
  type FigureDef,
  type Plan,
  type Spring,
} from "../figure-kit";

const FULL = 12; // V full scale of the meter
const DWELL = 1.2; // s per reading
const READINGS = [0, 0.7, 2.4, 5, 3.6];
const SWEEP = (100 * Math.PI) / 180;

type State = { t: number; step: number; needle: Spring };

export default function studyBasicComponents(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 40, [[60, -12, 40]]));
  const s = new Sketch(P);
  const Z = 9; // top of the bench plate

  bench(s, plate);
  ruler(s, { x: -30, y: 28, w: 76, d: 6, r: 1 });
  labelPlate(s, { x: 62, y: 23, w: 30, d: 11, r: 1 });

  // Breadboard: a lined strip of holes, the bus rails on the long edges.
  const board: Plan = { x: -106, y: -32, w: 124, d: 42, r: 2 };
  breadboard(s, board, Z);
  for (const [x, y] of k.corners(board, 2.5)) screw(s, x, y, Z + 3, 0.9);

  // LED stands on the board; its lamp is the part the reader watches.
  const LED = [-62, -14] as const;
  s.group("led", () => {
    s.cyl(LED[0], LED[1], 2.4, Z + 3, 6, { tone: "hi" }, 16, 0.6);
    s.cyl(LED[0], LED[1], 2.4, Z + 9, 2.4, { tone: "hi" }, 16, 0.9);
  });

  // Series resistor, bent over two holes.
  wire(s, [-88, -22, Z + 3], [-70, -22, Z + 3], [[-80, -18, Z + 6]], "mid");

  // Multimeter: case, dial face, arc of ticks, needle.
  const M = [60, -12] as const;
  const box: Plan = { x: 34, y: -36, w: 52, d: 48, r: 3 };
  s.slab(box, 0, 9, { tone: "mid" }, 0.8, 4);
  const FACE = 9;
  s.cyl(M[0], M[1], 15, 9, 3, { tone: "hi", crease: "lo" }, 56, 0.6);
  s.line(k.ring(M[0], M[1], 13.4, FACE, P, 56), { tone: "lo" });
  const scale = k.radialTicks(
    M[0],
    M[1],
    12,
    FULL,
    3,
    FACE,
    [1.2, 2.6],
    P,
    -SWEEP / 2,
    SWEEP,
  );
  s.line(scale.minor, { tone: "lo" }).line(scale.major, { tone: "mid" });
  const needleAt = (v: number) => {
    const a = -SWEEP / 2 + (Math.max(0, Math.min(FULL, v)) / FULL) * SWEEP;
    return k.lineOnTop(
      [M[0] - Math.sin(a) * 2.2, M[1] + Math.cos(a) * 2.2],
      [M[0] + Math.sin(a) * 11.2, M[1] - Math.cos(a) * 11.2],
      FACE + 0.2,
      P,
    );
  };
  s.liveLine("needle", needleAt(0), "lit", 1.1);
  s.cyl(M[0], M[1], 1.5, FACE, 0.8, { tone: "mid" }, 14);

  // Two probes: red to the LED anode row, black to the resistor's far end.
  terminal(s, 44, -26, 9, "hi");
  terminal(s, 44, -2, 9, "lo");
  wire(s, [44, -26, 16], [-62, -14, Z + 9], [[40, -6, 16]], "mid");
  wire(s, [44, -2, 16], [-70, -22, Z + 3], [[38, 10, 14]], "lo");

  const volts = (i: number) => READINGS[i];

  return {
    title: "Multimeter",
    hint: "Hover to read the probes",
    label:
      "A breadboard with a lit LED and a series resistor, probed by a dial multimeter. The meter reads the voltage across the probes as the reading steps through several values.",
    svg: s.html(),
    rest: () => ({ t: 0, step: -1, needle: { at: 0, rate: 0 } }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.step = calm ? 2 : Math.floor(st.t / DWELL) % READINGS.length;
      } else {
        st.t = 0;
        st.step = -1;
      }
      const target = st.step < 0 ? 0 : volts(st.step);
      const done = spring(st.needle, target, dt, 220, 24, calm);
      return (on && !calm) || !done;
    },
    draw(st, find) {
      setD(find("needle"), needleAt(st.needle.at));
      setOn(find("led"), st.needle.at > 0.3);
    },
    readout(st) {
      return `${Math.max(0, st.needle.at).toFixed(1)} V`;
    },
  };
}
