// Assembly Systems — the stack as a spring-loaded plate dispenser. PUSH
// takes a register's plate from the tray and lays it on top; the spring
// gives under it so the top stays at the rim. POP lifts the top plate
// back to its register: last in, first out. SP moves by two per plate,
// as the 8085's does.

import {
  bench,
  boundsOf,
  helixZ,
  k,
  labelPlate,
  ramp,
  ruler,
  setD,
  setMove,
  setOn,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const OPS = [
  { op: "PUSH", reg: 0 },
  { op: "PUSH", reg: 1 },
  { op: "PUSH", reg: 2 },
  { op: "POP", reg: 2 },
  { op: "POP", reg: 1 },
  { op: "POP", reg: 0 },
];
const REGS = ["B", "D", "H"];
const OP_TIME = 1.5;
const SP0 = 0x2400;
const PLATE = 3;
const TOP = 40;

type State = { t: number; on: boolean };

export default function assemblySystems(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 58, [[-30, 0, 70]]));
  const s = new Sketch(P);
  const C = [-36, 0] as const;
  const seatX = (r: number) => 28 + r * 27;
  const SEAT_Z = 5;

  bench(s, plate);
  ruler(s, { x: 6, y: 27, w: 96, d: 6, r: 1 });
  labelPlate(s, { x: -106, y: 22, w: 30, d: 11, r: 1 });

  // Register tray with three seats.
  const pad: Plan = { x: 12, y: -17, w: 86, d: 34, r: 2.5 };
  s.slab(pad, 0, SEAT_Z, { tone: "mid" }, 0.5);
  for (let r = 0; r < 3; r++)
    s.line(k.ring(seatX(r), 0, 13.4, SEAT_Z, P, 48), { tone: "lo" });
  s.dots(
    k.corners(pad, 2.6).map(([x, y]) => [x, y, SEAT_Z]),
    0.42,
    "mid",
  );

  // Column: base, back posts, spring, platform, plates, front posts.
  s.cyl(C[0], C[1], 23, 0, 4, { tone: "mid" }, 56, 0.6);
  const posts = s.byDepth(
    k.corners({ x: C[0] - 13, y: C[1] - 13, w: 26, d: 26, r: 0 }, 0),
  );
  const post = ([x, y]: [number, number]) => {
    s.cyl(x, y, 2.4, 4, TOP + 10, { tone: "mid" }, 18);
    s.cyl(x, y, 3.2, TOP + 12, 2, { tone: "mid" }, 18);
  };
  posts.slice(0, 2).forEach(post);
  s.slab(
    { x: C[0] - 13, y: C[1] - 14.2, w: 26, d: 2.4, r: 0.8 },
    TOP + 10,
    2,
    { tone: "mid" },
    0.2,
    2,
  );
  s.slab(
    { x: C[0] - 14.2, y: C[1] - 13, w: 2.4, d: 26, r: 0.8 },
    TOP + 10,
    2,
    { tone: "mid" },
    0.2,
    2,
  );

  const platZ = (n: number) => TOP - 2 - n * PLATE;
  const spring = (n: number) => helixZ(P, C[0], C[1], 9, 4, platZ(n), 6);
  s.liveLine("spring-back", spring(0).back, "lo", 0.8);
  s.group(
    "platform",
    () => {
      s.cyl(C[0], C[1], 14, 0, 2, { tone: "mid" }, 48, 0.4);
      s.line(k.ring(C[0], C[1], 9, 2, P, 32), { tone: "faint" });
    },
    k.translateAlong(P, [0, 0, platZ(0)]),
  );
  s.liveLine("spring-front", spring(0).front, "mid", 0.8);

  s.open("plates");
  for (let r = 0; r < 3; r++) {
    s.group(
      `plate-${r}`,
      () => {
        s.cyl(0, 0, 12.4, 0, PLATE, { tone: "hi", crease: "lo" }, 48, 0.6);
        s.line(k.ring(0, 0, 9, PLATE, P, 36), { tone: "faint" });
      },
      k.translateAlong(P, [seatX(r), 0, SEAT_Z]),
    );
  }
  s.close();

  posts.slice(2).forEach(post);
  s.slab(
    { x: C[0] - 13, y: C[1] + 11.8, w: 26, d: 2.4, r: 0.8 },
    TOP + 10,
    2,
    { tone: "mid" },
    0.2,
    2,
  );
  s.slab(
    { x: C[0] + 11.8, y: C[1] - 13, w: 2.4, d: 26, r: 0.8 },
    TOP + 10,
    2,
    { tone: "mid" },
    0.2,
    2,
  );

  /** Where every plate is, the stack depth, and the op under way at time t. */
  const scene = (st: State) => {
    const u = st.on ? st.t % (OP_TIME * OPS.length) : 0;
    const i = Math.min(OPS.length - 1, Math.floor(u / OP_TIME));
    const p = (u - i * OP_TIME) / OP_TIME;
    const depthBefore = [0, 1, 2, 3, 2, 1][i];
    const { op, reg } = OPS[i];
    const fly = st.on ? ramp(p, 0.05, 0.55) : 0;
    const settle = st.on ? ramp(p, 0.55, 0.8) : 0;
    const n =
      op === "PUSH"
        ? depthBefore + settle
        : depthBefore - (fly > 0 ? 1 : 0) * ramp(p, 0.05, 0.3);
    const stacked = (count: number) => [...Array(count).keys()];
    const inStack =
      op === "PUSH" ? stacked(depthBefore) : stacked(depthBefore - 1);
    return {
      i,
      p,
      op,
      reg,
      fly,
      n,
      inStack,
      depth:
        op === "PUSH"
          ? p > 0.55
            ? depthBefore + 1
            : depthBefore
          : p > 0.3
            ? depthBefore - 1
            : depthBefore,
    };
  };

  return {
    title: "Stack",
    hint: "Hover to push and pop",
    label:
      "The stack as a spring-loaded plate dispenser on a bench, beside a tray holding three register plates, B, D and H. PUSH lays a register's plate on top and the spring gives so the top stays at the rim; POP lifts the top plate back to its register, last in first out.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false }),
    step(st, dt, on, calm) {
      st.on = on;
      if (!on) {
        st.t = 0;
        return false;
      }
      st.t = calm ? 2.9 * OP_TIME : st.t + dt;
      return !calm;
    },
    draw(st, find) {
      const sc = scene(st);
      const base = platZ(sc.n) + 2;
      setMove(find("platform"), P, [0, 0, platZ(sc.n)]);
      const sp = spring(sc.n);
      setD(find("spring-back"), sp.back);
      setD(find("spring-front"), sp.front);
      // Stack order is push order: B at the bottom.
      const depth = new Map<number, number>();
      const order = OPS.slice(0, 3).map(({ reg }) => reg);
      for (let r = 0; r < 3; r++) {
        const node = find(`plate-${r}`);
        const m = order.indexOf(r);
        const moving = st.on && r === sc.reg;
        let at: [number, number, number] = [seatX(r), 0, SEAT_Z];
        if (st.on && sc.inStack.includes(m) && !(moving && sc.op === "POP"))
          at = [C[0], C[1], base + m * PLATE];
        if (moving) {
          const from: [number, number, number] =
            sc.op === "PUSH" ? [seatX(r), 0, SEAT_Z] : [C[0], C[1], TOP];
          const to: [number, number, number] =
            sc.op === "PUSH" ? [C[0], C[1], TOP] : [seatX(r), 0, SEAT_Z];
          const f = sc.fly;
          at = [
            from[0] + (to[0] - from[0]) * f,
            from[1] + (to[1] - from[1]) * f,
            from[2] + (to[2] - from[2]) * f + Math.sin(Math.PI * f) * 22,
          ];
          if (sc.op === "PUSH" && f >= 1) at = [C[0], C[1], base + m * PLATE];
        }
        setMove(node, P, at);
        depth.set(r, k.depthOf(at, P));
        setOn(node, moving && sc.fly > 0 && sc.fly < 1);
      }
      // Far plates paint first: up the stack, along the tray, the flying one last.
      const holder = find("plates");
      if (holder) {
        const nodes = [0, 1, 2]
          .sort((a, b) => depth.get(a)! - depth.get(b)!)
          .map((r) => find(`plate-${r}`)!);
        if (nodes.some((node, i) => holder.children[i] !== node))
          nodes.forEach((node) => holder.appendChild(node));
      }
    },
    readout(st) {
      if (!st.on) return `SP ${SP0.toString(16).toUpperCase()}h · empty`;
      const sc = scene(st);
      const sp = (SP0 - 2 * sc.depth).toString(16).toUpperCase();
      return `${sc.op} ${REGS[sc.reg]} · SP ${sp}h · ${sc.depth} deep`;
    },
  };
}
