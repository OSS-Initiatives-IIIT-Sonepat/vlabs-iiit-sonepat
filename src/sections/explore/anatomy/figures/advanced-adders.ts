// Advanced Adder Circuits — a 4-bit ripple-carry adder as four stage blocks
// with a carry ball. Each stage shows its A and B pegs and a sum flag; the
// carry rolls from bit 0 toward bit 3, two gate delays per stage, and a
// sum flag is only final once the carry has reached it.

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  ramp,
  ruler,
  screw,
  setMove,
  setSolid,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const PAIRS: [number, number][] = [
  [0b0111, 0b0001],
  [0b0101, 0b0011],
  [0b1111, 0b0001],
];
const TAU = 0.32; // s per gate delay on screen
const STAGE = 2 * TAU; // carry delay per bit
const HOLD = 1.6;
const CYCLE = 4 * STAGE + TAU + HOLD;

type State = { t: number; on: boolean };

const bit = (n: number, i: number) => (n >> i) & 1;

/** Carry into each stage and the carry out of bit 3. */
function carries(a: number, b: number) {
  const c = [0];
  for (let i = 0; i < 4; i++)
    c.push((bit(a, i) & bit(b, i)) | (bit(a, i) & c[i]) | (bit(b, i) & c[i]));
  return c;
}

export default function advancedAdders(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 24));
  const s = new Sketch(P);
  const cx = (i: number) => 52 - i * 34;
  const RAIL_Y = 15;
  const BALL_Z = 4;

  bench(s, plate);
  labelPlate(s, { x: 76, y: -30, w: 30, d: 11, r: 1 });
  ruler(s, { x: -60, y: 28, w: 110, d: 6, r: 1 });

  // Stage blocks, bit 3 (far left) to bit 0 (right), with their pegs and flags.
  const pegAt = (i: number, which: 0 | 1, up: number) =>
    k.cylinder(cx(i) + (which ? 5 : -5), -14, 2, 12, 0.6 + up * 4.4, P, 18);
  const flagAt = (i: number, up: number) =>
    k.slabOf(
      { x: cx(i) - 6, y: -4, w: 12, d: 2, r: 0.6 },
      12,
      0.6 + up * 8,
      P,
      2,
      0.2,
    );
  for (let i = 3; i >= 0; i--) {
    const block: Plan = { x: cx(i) - 14, y: -24, w: 28, d: 28, r: 2 };
    s.slab(block, 0, 12, { tone: "mid" }, 0.6);
    s.line(k.planOutline(k.insetPlan(block, 2.4), 12, P, 4), { tone: "faint" });
    for (const [x, y] of [
      [block.x + 3, block.y + 3],
      [block.x + block.w - 3, block.y + 3],
    ] as const)
      s.dots([[x, y, 12]], 0.42, "mid");
    s.line(
      k.planOutline({ x: cx(i) - 7, y: -4.6, w: 14, d: 3.2, r: 0.8 }, 12, P, 2),
      { tone: "lo" },
    );
    for (const which of [0, 1] as const) {
      s.line(k.ring(cx(i) + (which ? 5 : -5), -14, 2.8, 12, P, 16), {
        tone: "lo",
      });
      s.liveSolid(`peg-${i}-${which}`, pegAt(i, which, 0), {
        tone: "hi",
        crease: "lo",
      });
    }
    s.liveSolid(`flag-${i}`, flagAt(i, 0), { tone: "hi", crease: "lo" });
  }

  // Carry channel in front, a cup for the carry out, a plunger for carry in.
  const rail: Plan = { x: -86, y: RAIL_Y - 5, w: 160, d: 10, r: 2 };
  s.slab(rail, 0, BALL_Z, { tone: "mid" }, 0.5);
  s.line(
    k.lineOnTop(
      [rail.x, RAIL_Y - 1.6],
      [rail.x + rail.w, RAIL_Y - 1.6],
      BALL_Z,
      P,
    ),
    { tone: "faint" },
  );
  s.line(
    k.lineOnTop(
      [rail.x, RAIL_Y + 1.6],
      [rail.x + rail.w, RAIL_Y + 1.6],
      BALL_Z,
      P,
    ),
    { tone: "faint" },
  );
  for (let i = 0; i < 4; i++) screw(s, cx(i), RAIL_Y + 3.4, BALL_Z, 1);
  s.cyl(-96, RAIL_Y, 7, 0, 7, { tone: "mid" }, 32, 0.5);
  s.line(k.ring(-96, RAIL_Y, 5.6, 7, P, 32), { tone: "lo" });
  s.slab(
    { x: 74, y: RAIL_Y - 4, w: 8, d: 8, r: 1.2 },
    0,
    9,
    { tone: "mid" },
    0.4,
  );
  s.cyl(78, RAIL_Y, 2.2, 9, 3, { tone: "mid" }, 18);

  // The carry ball.
  s.add('<g data-part="ball" opacity="0">');
  (() => {
    s.halo({ x: -3, y: RAIL_Y - 3, w: 6, d: 6, r: 3 }, BALL_Z, 2);
    s.cyl(0, RAIL_Y, 3, BALL_Z, 4, { tone: "hi", lit: true }, 24, 0.8);
    s.cyl(0, RAIL_Y, 2.2, BALL_Z + 4, 1.4, { tone: "hi", lit: true }, 20);
  })();
  s.add("</g>");

  const pairOf = (st: State) => PAIRS[Math.floor(st.t / CYCLE) % PAIRS.length];
  const local = (st: State) => (st.on ? st.t % CYCLE : 0);

  /** Sum bits as they stand at time u: final only after the carry arrives. */
  const sumAt = (a: number, b: number, u: number) => {
    const c = carries(a, b);
    let out = 0;
    for (let i = 0; i < 4; i++) {
      const arrived = u >= TAU + i * STAGE;
      out |= (bit(a, i) ^ bit(b, i) ^ (arrived ? c[i] : 0)) << i;
    }
    return out;
  };

  return {
    title: "Ripple-carry adder",
    hint: "Hover to add",
    label:
      "A four-bit ripple-carry adder as four stage blocks on a bench, bit 3 on the left and bit 0 on the right. Pegs show the A and B bits and a flag shows each sum bit. The carry is a ball that rolls from stage to stage, two gate delays per bit, and each sum flag settles only after the carry reaches it.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false }),
    step(st, dt, on, calm) {
      st.on = on;
      if (!on) {
        st.t = 0;
        return false;
      }
      st.t = calm ? 4 * STAGE + TAU : st.t + dt;
      return !calm;
    },
    draw(st, find) {
      const [a, b] = st.on ? pairOf(st) : [0, 0];
      const u = local(st);
      const show = st.on ? ramp(u, 0, 0.25) : 0;
      const sum = sumAt(a, b, u);
      for (let i = 0; i < 4; i++) {
        setSolid(find(`peg-${i}-0`), pegAt(i, 0, bit(a, i) * show));
        setSolid(find(`peg-${i}-1`), pegAt(i, 1, bit(b, i) * show));
        setSolid(find(`flag-${i}`), flagAt(i, bit(sum, i) * show));
      }
      // The ball runs along the chain of carries that starts at bit 0.
      const c = carries(a, b);
      let last = 0;
      while (last < 4 && c[last + 1]) last++;
      const x0 = cx(0);
      let x = x0;
      let fade = 0;
      if (st.on && c[1]) {
        const start = TAU;
        const reach = last === 4 ? -96 : cx(last);
        const p = Math.min(last, Math.max(0, (u - start) / STAGE));
        x = x0 + (reach - x0) * (p / last);
        const end = start + last * STAGE;
        fade =
          ramp(u, start - TAU, start) *
          (last === 4 ? 1 : 1 - ramp(u, end, end + TAU));
      }
      const ball = find("ball");
      setMove(ball, P, [x, 0, last === 4 && x <= -95 ? -3 : 0]);
      ball?.setAttribute("opacity", fade.toFixed(2));
    },
    readout(st) {
      if (!st.on) return "4 bits · 2τ per carry";
      const [a, b] = pairOf(st);
      const u = local(st);
      const f = (n: number) => n.toString(2).padStart(4, "0");
      const c = carries(a, b);
      const settled = u >= TAU + 4 * STAGE;
      const delay = Math.min(8, Math.floor(u / TAU));
      return `${f(a)}+${f(b)} · ${delay}τ · ${settled ? "=" : "S"} ${c[4] ? "1" : ""}${f(sumAt(a, b, u))}`;
    },
  };
}
