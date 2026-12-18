// Sequential Logic — a MOD-10 decade counter as two ratchet wheels. Each
// clock press advances the units wheel one tooth of ten; passing 9 → 0 its
// carry pin kicks the tens wheel on by one. The four lamps show Q3..Q0 of
// the units count, as a 74HC161 wired to clear at 10 would.

import {
  bench,
  boundsOf,
  follow,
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

const PERIOD = 0.55; // s per clock

type State = {
  t: number;
  n: number;
  units: number;
  tens: number;
  press: number;
};

export default function sequentialLogic(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 26));
  const s = new Sketch(P);
  const U = { x: -30, y: -4, r: 25 };
  const T = { x: 40, y: -8, r: 19 };
  const TOOTH = (2 * Math.PI) / 10;

  bench(s, plate);
  ruler(s, { x: -10, y: 28, w: 96, d: 6, r: 1 });
  labelPlate(s, { x: -106, y: -32, w: 30, d: 11, r: 1 });

  const teeth = (w: typeof U, angle: number) => {
    const t = k.radialTicks(
      w.x,
      w.y,
      w.r - 0.6,
      10,
      1,
      7,
      [4, 4],
      P,
      Math.PI + angle,
    );
    return t.major;
  };
  const mark = (w: typeof U, angle: number) => {
    const a = Math.PI + angle;
    return k.lineOnTop(
      [w.x + Math.sin(a) * 6.5, w.y - Math.cos(a) * 6.5],
      [w.x + Math.sin(a) * (w.r - 5), w.y - Math.cos(a) * (w.r - 5)],
      7.1,
      P,
    );
  };
  const wheel = (w: typeof U, name: string) => {
    s.cyl(w.x, w.y, w.r + 4, 0, 3, { tone: "lo" }, 64, 0.5);
    s.cyl(w.x, w.y, w.r, 3, 4, { tone: "hi", crease: "lo" }, 64, 0.6);
    const top = 7;
    s.line(k.ring(w.x, w.y, w.r - 6, top, P, 48), { tone: "faint" });
    s.liveLine(`${name}-teeth`, teeth(w, 0), "mid", 0.8);
    s.liveLine(`${name}-mark`, mark(w, 0), "lit", 1.2);
    s.cyl(w.x, w.y, 5, top, 3, { tone: "mid" }, 28, 0.4);
    s.line(k.knurl(w.x, w.y, 5, top, top + 3, 24, P), { tone: "lo" });
    s.dots([[w.x, w.y, top + 3]], 0.5, "hi");
    // Pawl: a fixed tooth on a post at the front, where the count is read.
    const py = w.y + w.r + 4.5;
    s.cyl(w.x, py, 2.4, 0, 9, { tone: "mid" }, 18);
    s.slab(
      { x: w.x - 1.2, y: py - 6, w: 2.4, d: 6, r: 0.6 },
      7.4,
      1.4,
      { tone: "mid" },
      0,
      2,
    );
  };
  wheel(U, "units");
  wheel(T, "tens");

  // Carry lever between the wheels.
  s.cyl(6, -10, 3, 0, 8, { tone: "mid" }, 20);
  s.slab(
    { x: -2, y: -11.5, w: 18, d: 3, r: 1.4 },
    8,
    1.6,
    { tone: "mid" },
    0.3,
    3,
  );
  s.dots([[6, -10, 9.6]], 0.45, "hi");

  // Clock plunger.
  const C = [-86, 10] as const;
  s.slab(
    { x: C[0] - 9, y: C[1] - 9, w: 18, d: 18, r: 2 },
    0,
    8,
    { tone: "mid" },
    0.6,
  );
  s.dots(
    k
      .corners({ x: C[0] - 9, y: C[1] - 9, w: 18, d: 18, r: 2 }, 2.4)
      .map(([x, y]) => [x, y, 8]),
    0.42,
    "mid",
  );
  s.cyl(C[0], C[1], 6, 8, 1.4, { tone: "lo" }, 28);
  s.group("clk", () => {
    s.cyl(C[0], C[1], 4.6, 9.4, 4, { tone: "hi", crease: "lo" }, 28, 0.6);
    s.line(k.ring(C[0], C[1], 2.6, 13.4, P, 20), { tone: "faint" });
  });

  // Q3..Q0 lamps.
  const strip: Plan = { x: 64, y: 14, w: 40, d: 10, r: 1.5 };
  s.slab(strip, 0, 3, { tone: "mid" }, 0.4);
  for (let q = 3; q >= 0; q--) {
    const x = strip.x + 6 + (3 - q) * 9.4;
    s.cyl(x, strip.y + 5, 3, 3, 0.8, { tone: "lo" }, 20);
    s.group(`q-${q}`, () =>
      s.cyl(
        x,
        strip.y + 5,
        2.2,
        3.8,
        2.4,
        { tone: "hi", crease: "lo" },
        20,
        0.4,
      ),
    );
  }

  return {
    title: "Decade counter",
    hint: "Hover to clock",
    label:
      "A decade counter as two ratchet wheels of ten teeth on a bench. Each press of the clock plunger turns the units wheel one tooth; passing nine to zero, a carry lever kicks the tens wheel on by one. Four lamps show the units count in binary.",
    svg: s.html(),
    rest: () => ({ t: 0, n: 0, units: 0, tens: 0, press: 0 }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.n = calm ? 27 : Math.floor(st.t / PERIOD);
      } else {
        st.t = 0;
        st.n = 0;
      }
      const uWant = st.n * TOOTH;
      const tWant = Math.floor(st.n / 10) * TOOTH;
      st.units = follow(st.units, uWant, dt, on ? 0.07 : 0.2, calm);
      st.tens = follow(st.tens, tWant, dt, on ? 0.09 : 0.2, calm);
      const phase = (st.t % PERIOD) / PERIOD;
      st.press =
        on && !calm ? ramp(phase, 0, 0.12) * (1 - ramp(phase, 0.3, 0.6)) : 0;
      return (on && !calm) || st.units !== uWant || st.tens !== tWant;
    },
    draw(st, find) {
      setD(find("units-teeth"), teeth(U, st.units));
      setD(find("units-mark"), mark(U, st.units));
      setD(find("tens-teeth"), teeth(T, st.tens));
      setD(find("tens-mark"), mark(T, st.tens));
      setMove(find("clk"), P, [0, 0, -st.press * 2.4]);
      const u = st.n % 10;
      for (let q = 0; q < 4; q++)
        setOn(find(`q-${q}`), st.t > 0 && ((u >> q) & 1) === 1);
    },
    readout(st) {
      if (st.t === 0) return "MOD-10 · 4 flip-flops";
      return `clk ${st.n} · Q ${(st.n % 10).toString(2).padStart(4, "0")} · ${Math.floor(st.n / 10) % 10}${st.n % 10}`;
    },
  };
}
