// 8085 Assembly Programming — bubble sort, the classic array lab, as a
// rack of rods. Each rod's height is its byte. A comparator carriage
// steps along adjacent pairs, CMP-ing them; where the left is larger the
// two rods swap (one steps forward to pass the other). Each pass parks the
// largest remaining rod at the right end.

import {
  bench,
  boundsOf,
  follow,
  k,
  labelPlate,
  ramp,
  ruler,
  setMove,
  setOn,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const START = [7, 3, 9, 1, 6, 4];
const CMP = 0.55;
const SWAP = 1.05;

type Event = {
  pass: number;
  j: number;
  before: number[];
  swap: boolean;
  at: number;
};

function plan(): { events: Event[]; total: number } {
  const events: Event[] = [];
  const a = [...START];
  let at = 0;
  for (let pass = 1; pass < a.length; pass++) {
    let swapped = false;
    for (let j = 0; j < a.length - pass; j++) {
      const swap = a[j] > a[j + 1];
      events.push({ pass, j, before: [...a], swap, at });
      at += CMP + (swap ? SWAP : 0);
      if (swap) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return { events, total: at };
}

type State = { t: number; on: boolean; x: number[]; y: number[]; z: number[] };

export default function assembly8085(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 62));
  const s = new Sketch(P);
  const slot = (i: number) => -62 + i * 22;
  const heightOf = (v: number) => 8 + v * 4.2;
  const BASE = 5;
  const { events, total } = plan();
  const SWAPS = events.filter((e) => e.swap).length;

  bench(s, plate);
  ruler(s, { x: -70, y: 27, w: 130, d: 6, r: 1 });
  labelPlate(s, { x: 76, y: 18, w: 30, d: 11, r: 1 });

  // Back rail and the comparator carriage with two probe fingers.
  s.slab({ x: -86, y: -30, w: 160, d: 5, r: 1 }, 0, 4, { tone: "mid" }, 0.4);
  for (const x of [-90, 74])
    s.slab({ x, y: -32, w: 4, d: 9, r: 1 }, 0, 8, { tone: "mid" }, 0.4);
  s.open("carriage", k.translateAlong(P, [slot(0) + 11, 0, 0]));
  s.slab({ x: -9, y: -33, w: 18, d: 11, r: 1.4 }, 4, 5, { tone: "mid" }, 0.5);
  s.cyl(0, -27.5, 3, 9, 48, { tone: "mid" }, 22);
  s.line(k.sideArc(0, -27.5, 3, 34, P, 14), { tone: "faint" });
  s.slab({ x: -14, y: -30, w: 28, d: 5, r: 1.2 }, 57, 4, { tone: "mid" }, 0.4);
  s.close();

  // Rack with six sockets.
  const rack: Plan = { x: -80, y: -14, w: 150, d: 28, r: 2 };
  s.slab(
    rack,
    0,
    BASE,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(rack, 2.5, P, 4), { tone: "faint" }),
    },
    0.5,
  );
  for (let i = 0; i < 6; i++) {
    s.line(k.ring(slot(i), 0, 7, BASE, P, 32), { tone: "lo" });
    s.dots(
      [
        [slot(i) + 11, -10, BASE],
        [slot(i) + 11, 10, BASE],
      ],
      0.4,
      "mid",
    );
  }

  // Rods, one per value.
  s.open("rods");
  START.forEach((v, i) => {
    s.group(
      `rod-${v}`,
      () => {
        s.halo({ x: -5, y: -5, w: 10, d: 10, r: 5 }, BASE, 2);
        s.cyl(
          0,
          0,
          5,
          BASE,
          heightOf(v),
          { tone: "hi", crease: "lo" },
          32,
          0.5,
        );
        s.line(k.sideArc(0, 0, 5, BASE + 4, P, 18), { tone: "faint" });
        s.cyl(0, 0, 3, BASE + heightOf(v), 1.2, { tone: "mid" }, 20);
        s.dots([[0, 0, BASE + heightOf(v) + 1.2]], 0.45, "mid");
      },
      k.translateAlong(P, [slot(i), 0, 0]),
    );
  });
  s.close();

  // Probe fingers reach over the rods from the carriage's top bar.
  s.open("fingers", k.translateAlong(P, [slot(0) + 11, 0, 0]));
  for (const dx of [-11, 11]) {
    s.cyl(dx, 0, 1, 54, 4, { tone: "hi", lit: true }, 12);
    s.slab(
      { x: dx - 1.4, y: -26, w: 2.8, d: 28, r: 0.6 },
      58,
      2.4,
      { tone: "mid" },
      0.2,
      2,
    );
  }
  s.close();

  const eventAt = (t: number) => {
    let e = events[0];
    for (const ev of events) if (ev.at <= t) e = ev;
    return e;
  };

  return {
    title: "Bubble sort",
    hint: "Hover to sort",
    label:
      "Bubble sort as a rack of six rods on a bench; each rod's height is its value: 7, 3, 9, 1, 6, 4. A comparator carriage on a back rail steps along each adjacent pair; where the left rod is taller the two swap places, one stepping forward to pass the other. Each pass parks the tallest remaining rod at the right.",
    svg: s.html(),
    rest: () => ({
      t: 0,
      on: false,
      x: START.map((_, i) => slot(i)),
      y: START.map(() => 0),
      z: START.map(() => 0),
    }),
    step(st, dt, on, calm) {
      st.on = on;
      if (on) {
        st.t = calm ? total : Math.min(total + 3, st.t + dt);
        const done = st.t >= total;
        const final = [...START].sort((a, b) => a - b);
        START.forEach((v, r) => {
          if (done) {
            st.x[r] = follow(st.x[r], slot(final.indexOf(v)), dt, 0.1, calm);
            st.y[r] = follow(st.y[r], 0, dt, 0.1, calm);
            return;
          }
          const e = eventAt(st.t);
          const p = e.swap ? ramp(st.t - e.at, CMP, CMP + SWAP) : 0;
          const i = e.before.indexOf(v);
          let x = slot(i);
          let y = 0;
          if (e.swap && i === e.j) {
            x = slot(i) + 22 * p;
            y = 16 * Math.sin(Math.PI * p);
          } else if (e.swap && i === e.j + 1) {
            x = slot(i) - 22 * p;
          }
          st.x[r] = x;
          st.y[r] = y;
        });
        return !calm && st.t < total + 3;
      }
      st.t = 0;
      let moving = false;
      START.forEach((_, r) => {
        const goal = slot(r);
        // Rods going right step forward so they pass the ones going left.
        const yGoal = Math.abs(st.x[r] - goal) > 1 && goal > st.x[r] ? 16 : 0;
        st.x[r] = follow(st.x[r], goal, dt, 0.22, calm);
        st.y[r] = follow(st.y[r], yGoal, dt, 0.08, calm);
        if (st.x[r] !== goal || st.y[r] !== 0) moving = true;
      });
      return moving;
    },
    draw(st, find) {
      const holder = find("rods");
      const order = START.map((v, r) => ({
        v,
        r,
        d: k.depthOf([st.x[r], st.y[r], 0], P),
      })).sort((a, b) => a.d - b.d);
      START.forEach((v, r) =>
        setMove(find(`rod-${v}`), P, [st.x[r], st.y[r], 0]),
      );
      if (
        holder &&
        order.some(({ v }, i) => holder.children[i] !== find(`rod-${v}`))
      )
        order.forEach(({ v }) => holder.appendChild(find(`rod-${v}`)!));
      const e = st.on && st.t < total ? eventAt(st.t) : null;
      const cx = e ? slot(e.j) + 11 : st.on ? slot(4) + 11 : slot(0) + 11;
      setMove(find("carriage"), P, [cx, 0, 0]);
      setMove(find("fingers"), P, [cx, 0, 0]);
      START.forEach((v) =>
        setOn(
          find(`rod-${v}`),
          !!e &&
            (e.before[e.j] === v || e.before[e.j + 1] === v) &&
            st.t - e.at < CMP,
        ),
      );
    },
    readout(st) {
      if (!st.on) return `6 bytes · ${START.join(" ")}`;
      if (st.t >= total) return `sorted · ${SWAPS} swaps`;
      const e = eventAt(st.t);
      const a = e.before[e.j];
      const b = e.before[e.j + 1];
      return `pass ${e.pass} · CMP ${a}, ${b} · ${e.swap ? "swap" : "keep"}`;
    },
  };
}
