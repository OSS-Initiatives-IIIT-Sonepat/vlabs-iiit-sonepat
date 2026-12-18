// Fundamentals of Electrical and Electronics Engineering — a laminated
// transformer with a tapped secondary. The tap switch picks 50 to 200
// secondary turns against 200 primary turns, and the voltmeter needle
// swings to Vs = Vp · Ns / Np.

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  ruler,
  screw,
  setD,
  Sketch,
  spring,
  terminal,
  view,
  wire,
  type FigureDef,
  type Plan,
  type Spring,
} from "../figure-kit";

const VP = 230;
const NP = 200;
const TAPS = [50, 100, 150, 200];
const FULL = 250; // V full scale
const DWELL = 1.4;
const SWEEP = (100 * Math.PI) / 180;

type State = { t: number; tap: number; needle: Spring; knob: Spring };

export default function fee(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 50, [[-78, -16, 52]]));
  const s = new Sketch(P);

  bench(s, plate);
  ruler(s, { x: -30, y: 28, w: 76, d: 6, r: 1 });
  labelPlate(s, { x: 62, y: 23, w: 30, d: 11, r: 1 });

  // Core: bottom channel, laminated stack, top clamp.
  const chan: Plan = { x: -84, y: -16, w: 66, d: 32, r: 1.5 };
  s.slab(chan, 0, 6, { tone: "mid" }, 0.5);
  for (const [x, y] of k.corners(chan, 3.4)) screw(s, x, y, 6, 1.4);
  const core: Plan = { x: -80, y: -12, w: 58, d: 24, r: 0.5 };
  s.slab(core, 6, 40, { tone: "mid" }, 0, 2);
  const lam: string[] = [];
  for (let y = core.y + 1.5; y < core.y + core.d; y += 1.5)
    lam.push(k.segment([core.x + core.w, y, 6], [core.x + core.w, y, 46], P));
  s.line(lam.join(""), { tone: "faint" });
  const clamp: Plan = { x: -84, y: -16, w: 66, d: 32, r: 1.5 };
  s.slab(clamp, 46, 4, { tone: "mid" }, 0.5);
  for (const [x, y] of k.corners(clamp, 3.4)) screw(s, x, y, 50, 1.4);
  s.text(k.topMatrix([-51, 4], 50, P, "x"), "230 V : 50–200", 2.4, "lo");

  // Bobbins: flanges and windings, primary dense, secondary sparse.
  const coil = (x0: number, pitch: number) => {
    const flange: Plan = { x: x0 - 2, y: -19, w: 24, d: 38, r: 3 };
    const wind: Plan = { x: x0, y: -17, w: 20, d: 34, r: 4 };
    s.slab(flange, 10, 1.4, { tone: "mid" }, 0.3, 4);
    const turns: string[] = [];
    for (let z = 12.4; z < 39.4; z += pitch)
      turns.push(k.sideSeam(wind, z, P, 4));
    s.slab(
      wind,
      11.4,
      28.2,
      {
        tone: "hi",
        crease: "lo",
        inner: k.lineSvg(turns.join(""), { tone: "faint" }),
      },
      0,
      4,
    );
    s.slab(flange, 39.6, 1.4, { tone: "mid" }, 0.3, 4);
  };
  coil(-77, 1.2);
  coil(-48, 2.6);

  // Primary leads to the supply posts.
  terminal(s, -86, 28, 0);
  terminal(s, -72, 28, 0);
  wire(s, [-70, 17, 16], [-86, 28, 7], [[-74, 24, 14]], "mid");
  wire(s, [-62, 17, 34], [-72, 28, 7], [[-64, 26, 24]], "mid");

  // Secondary taps fan out to the four studs of the tap switch.
  const SW = [10, 8] as const;
  const studAngle = (i: number) => -0.95 + i * 0.63;
  const stud = (i: number): [number, number] => [
    SW[0] + Math.sin(studAngle(i)) * 10,
    SW[1] - Math.cos(studAngle(i)) * 10,
  ];
  s.cyl(SW[0], SW[1], 14, 0, 3, { tone: "lo" }, 40, 0.4);
  TAPS.forEach((n, i) => {
    const z = 12.4 + (n / 200) * 26;
    const [sx, sy] = stud(i);
    wire(
      s,
      [-30, 17, z],
      [sx, sy, 5.4],
      [[-22, 17 + i * 1.6, Math.max(4, z - 6)]],
      "mid",
    );
  });
  for (let i = 0; i < 4; i++) {
    const [sx, sy] = stud(i);
    s.cyl(sx, sy, 1.8, 3, 2.4, { tone: "mid" }, 16);
  }
  s.cyl(SW[0], SW[1], 6.5, 3, 1, { tone: "lo" }, 28);
  s.cyl(SW[0], SW[1], 5.4, 4, 5, { tone: "mid" }, 28, 0.5);
  s.line(k.knurl(SW[0], SW[1], 5.4, 4, 9, 30, P), { tone: "lo" });
  const pointer = (a: number) =>
    k.lineOnTop(
      [SW[0] - Math.sin(a) * 1.6, SW[1] + Math.cos(a) * 1.6],
      [SW[0] + Math.sin(a) * 9.6, SW[1] - Math.cos(a) * 9.6],
      9,
      P,
    );
  s.liveLine("tap", pointer(studAngle(3)), "hi", 1.1);
  s.dots([[SW[0], SW[1], 9]], 0.5, "hi");

  // Voltmeter: case, face, arc of ticks, needle.
  const M = [66, -8] as const;
  const box: Plan = { x: 44, y: -30, w: 46, d: 44, r: 3 };
  s.slab(box, 0, 9, { tone: "mid" }, 0.8, 4);
  s.dots(
    k.corners(box, 3).map(([x, y]) => [x, y, 9]),
    0.45,
    "mid",
  );
  s.cyl(M[0], M[1], 18, 9, 3, { tone: "hi", crease: "lo" }, 56, 0.6);
  const FACE = 12;
  s.line(k.ring(M[0], M[1], 16.4, FACE, P, 56), { tone: "lo" });
  const scale = k.radialTicks(
    M[0],
    M[1],
    14.6,
    25,
    5,
    FACE,
    [1.3, 2.8],
    P,
    -SWEEP / 2,
    SWEEP,
  );
  s.line(scale.minor, { tone: "lo" }).line(scale.major, { tone: "mid" });
  const needleAt = (v: number) => {
    const a = -SWEEP / 2 + (Math.max(0, Math.min(FULL, v)) / FULL) * SWEEP;
    return k.lineOnTop(
      [M[0] - Math.sin(a) * 2.6, M[1] + Math.cos(a) * 2.6],
      [M[0] + Math.sin(a) * 13.6, M[1] - Math.cos(a) * 13.6],
      FACE + 0.2,
      P,
    );
  };
  s.liveLine("needle", needleAt(0), "lit", 1.1);
  s.cyl(M[0], M[1], 1.6, FACE, 0.8, { tone: "mid" }, 14);
  terminal(s, 52, 6, 9);
  terminal(s, 80, 6, 9, "lo");
  wire(
    s,
    [SW[0], SW[1] + 6.5, 3],
    [52, 6, 16],
    [
      [30, 20, 1],
      [52, 20, 1],
    ],
    "mid",
  );
  wire(
    s,
    [-30, 17, 12.4],
    [80, 6, 16],
    [
      [-26, 22, 1],
      [80, 22, 1],
    ],
    "lo",
  );

  const vs = (tap: number) => (VP * TAPS[tap]) / NP;

  return {
    title: "Transformer",
    hint: "Hover to change taps",
    label:
      "A laminated transformer on a bench: a dense 200-turn primary and a tapped secondary. A rotary tap switch picks 50, 100, 150 or 200 secondary turns and a voltmeter reads the secondary voltage, 230 volts times the turns ratio.",
    svg: s.html(),
    rest: () => ({
      t: 0,
      tap: -1,
      needle: { at: 0, rate: 0 },
      knob: { at: studAngle(3), rate: 0 },
    }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.tap = calm ? 1 : Math.floor(st.t / DWELL) % 4;
      } else {
        st.t = 0;
        st.tap = -1;
      }
      const knobDone = spring(
        st.knob,
        studAngle(st.tap < 0 ? 3 : st.tap),
        dt,
        260,
        26,
        calm,
      );
      const needleDone = spring(
        st.needle,
        st.tap < 0 ? 0 : vs(st.tap),
        dt,
        55,
        7,
        calm,
      );
      return (on && !calm) || !knobDone || !needleDone;
    },
    draw(st, find) {
      setD(find("tap"), pointer(st.knob.at));
      setD(find("needle"), needleAt(st.needle.at));
    },
    readout(st) {
      if (st.tap < 0) return `${VP} V · Np ${NP}`;
      return `Ns ${TAPS[st.tap]} : Np ${NP} · ${Math.max(0, st.needle.at).toFixed(0)} V`;
    },
  };
}
