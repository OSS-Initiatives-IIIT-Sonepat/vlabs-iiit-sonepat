// Software Engineering — a control flow graph as a board of posts joined by
// tracks. A ball runs each test through the graph, and every post it passes
// stays lit: that is coverage.

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  ruler,
  setMove,
  setOn,
  Sketch,
  view,
  type FigureDef,
  type Plan,
  type Plane,
} from "../figure-kit";

const NODES: Plane[] = [
  [-88, -4],
  [-48, -4],
  [-8, -24],
  [-8, 16],
  [32, -4],
  [72, -4],
];
const EDGES = [
  [0, 1],
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [4, 5],
] as const;
const TESTS = [
  [0, 1, 2, 4, 5],
  [0, 1, 3, 4, 5],
];
const HOP = 0.45; // s per edge
const REST = 0.5;
const RUN = HOP * 4 + REST;

type State = { t: number; calm: boolean };

export default function softwareEngineering(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -44, w: 236, d: 88, r: 7 };
  const P = view(boundsOf(plate, 20));
  const s = new Sketch(P);

  bench(s, plate);
  ruler(s, { x: -100, y: 31, w: 100, d: 6, r: 1 });
  labelPlate(s, { x: 68, y: 26, w: 34, d: 11, r: 1 });

  for (const [a, b] of EDGES) {
    const [p, q] = [NODES[a], NODES[b]];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = [(-(q[1] - p[1]) / d) * 1.6, ((q[0] - p[0]) / d) * 1.6];
    for (const side of [-1, 1])
      s.line(
        k.lineOnTop(
          [p[0] + n[0] * side, p[1] + n[1] * side],
          [q[0] + n[0] * side, q[1] + n[1] * side],
          0.3,
          P,
        ),
        { tone: "mid" },
      );
  }
  for (const [x, y] of s.byDepth(NODES)) {
    const i = NODES.findIndex((n) => n[0] === x && n[1] === y);
    s.cyl(x, y, 11, 0, 2.4, { tone: "lo" }, 40, 0.4);
    s.group(`node-${i}`, () => {
      s.cyl(x, y, 8.6, 2.4, 3.6, { tone: "hi", crease: "lo" }, 36, 0.6);
      s.line(k.ring(x, y, 5.6, 6, P, 28), { tone: "faint" });
    });
  }
  s.group("ball", () => s.cyl(0, 0, 3, 6, 3.6, { tone: "hi" }, 20, 1.2));

  const runOf = (st: State) =>
    st.calm ? TESTS.length : Math.floor(st.t / RUN);
  const covered = (st: State) => {
    const seen = new Set<number>();
    TESTS.forEach((path, i) => {
      if (st.t === 0 || i > runOf(st)) return;
      const hops =
        i < runOf(st) ? 4 : Math.min(4, Math.floor((st.t - i * RUN) / HOP));
      for (const n of path.slice(0, hops + 1)) seen.add(n);
    });
    return seen;
  };

  return {
    title: "Test coverage",
    hint: "Hover to run the tests",
    label:
      "A control flow graph on a bench: six round posts joined by tracks, with one decision that splits the way in two. A ball runs two tests through it, and the posts it passes light up.",
    svg: s.html(),
    rest: () => ({ t: 0, calm: false }),
    step(st, dt, on, calm) {
      st.calm = calm;
      st.t = on ? st.t + dt : 0;
      return on && !calm && st.t < RUN * TESTS.length;
    },
    draw(st, find) {
      const run = Math.min(runOf(st), TESTS.length - 1);
      const path = TESTS[run];
      const at = st.calm
        ? 4
        : Math.min(4, Math.max(0, (st.t - run * RUN) / HOP));
      const i = Math.min(3, Math.floor(at));
      const [a, b] = [NODES[path[i]], NODES[path[i + 1]]];
      const f = at - i;
      setMove(find("ball"), P, [
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f,
        0,
      ]);
      const seen = covered(st);
      NODES.forEach((_, n) => setOn(find(`node-${n}`), seen.has(n)));
    },
    readout(st) {
      if (st.t === 0) return "6 nodes · V(G) = 2";
      return `test ${Math.min(runOf(st) + 1, TESTS.length)} · nodes ${covered(st).size}/6`;
    },
  };
}
