// Combinational Arithmetic — Boolean algebra in relays. Two push buttons
// energise two relays whose contacts are wired in parallel, so the lamp
// shows A + B: either armature pulling in closes the circuit.

import {
  bench,
  boundsOf,
  follow,
  k,
  labelPlate,
  ruler,
  setMove,
  setOn,
  Sketch,
  terminal,
  view,
  wire,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const DWELL = 1.2;

type State = { t: number; row: number; pull: number[]; press: number[] };

export default function combinationalArithmetic(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 30));
  const s = new Sketch(P);
  const RELAYS = [-62, -18];
  const LAMP = [56, -4] as const;

  bench(s, plate);
  ruler(s, { x: 8, y: 27, w: 92, d: 6, r: 1 });
  labelPlate(s, { x: 76, y: -32, w: 30, d: 11, r: 1 });

  // Supply posts and the common return.
  terminal(s, 24, -28, 0);
  terminal(s, 40, -28, 0, "lo");

  const relay = (cx: number, i: number) => {
    const base: Plan = { x: cx - 13, y: -20, w: 26, d: 26, r: 1.5 };
    s.slab(base, 0, 3, { tone: "lo" }, 0.4);
    s.dots(
      k.corners(base, 2.4).map(([x, y]) => [x, y, 3]),
      0.42,
      "mid",
    );
    // Yoke at the back right, coil in front of it.
    s.slab(
      { x: cx + 4, y: -15, w: 3, d: 14, r: 0.4 },
      3,
      22,
      { tone: "mid" },
      0,
      1,
    );
    s.cyl(cx - 4, -8, 7, 3, 1.2, { tone: "mid" }, 32);
    const turns: string[] = [];
    for (let z = 5.6; z < 20; z += 1.3)
      turns.push(k.sideArc(cx - 4, -8, 6, z, P, 18));
    s.solid(k.cylinder(cx - 4, -8, 6, 4.2, 16, P, 32), {
      tone: "hi",
      crease: "lo",
      inner: k.lineSvg(turns.join(""), { tone: "faint" }),
    });
    s.cyl(cx - 4, -8, 7, 20.2, 1.2, { tone: "mid" }, 32);
    s.cyl(cx - 4, -8, 3, 21.4, 1.4, { tone: "mid" }, 20);
    // Fixed contact below it.
    s.slab(
      { x: cx + 10, y: -9.5, w: 3, d: 3, r: 0.4 },
      3,
      18,
      { tone: "mid" },
      0,
      1,
    );
    s.dots([[cx + 14.6, -8, 21.4]], 0.6, "mid");
    s.slab(
      { x: cx + 10, y: -9.5, w: 6, d: 3, r: 0.4 },
      21,
      0.8,
      { tone: "mid" },
      0,
      1,
    );
    // Armature and moving contact, hinged on the yoke.
    s.group(`arm-${i}`, () => {
      s.slab(
        { x: cx - 10, y: -13, w: 17, d: 10, r: 0.6 },
        24.6,
        1.6,
        { tone: "mid" },
        0.2,
        1,
      );
      s.slab(
        { x: cx + 7, y: -9, w: 9, d: 2, r: 0.4 },
        25,
        1,
        { tone: "hi", crease: "lo" },
        0,
        1,
      );
      s.dots([[cx + 14.6, -8, 24.8]], 0.6, "hi");
    });
    // Push button in front, wired to the coil.
    const by = 20;
    s.cyl(cx, by, 6, 0, 4, { tone: "mid" }, 6);
    s.cyl(cx, by, 4.6, 4, 1, { tone: "lo" }, 28);
    s.group(`btn-${i}`, () => {
      s.cyl(cx, by, 3.8, 5, 3, { tone: "hi", crease: "lo" }, 28, 0.5);
      s.line(k.ring(cx, by, 2, 8, P, 16), { tone: "faint" });
    });
    wire(s, [cx - 6, by, 2], [cx - 9, 6, 3], [[cx - 9, by - 4, 0.5]], "mid");
    wire(
      s,
      [cx + 13, -6, 1.5],
      [24, -28, 1.2],
      [
        [cx + 18, -6, 0.5],
        [cx + 18, -34 + i * 3, 0.5],
        [20, -34 + i * 3, 0.5],
      ],
      "mid",
    );
  };
  RELAYS.forEach((cx, i) => relay(cx, i));

  // Contacts in parallel onto one bus to the lamp.
  wire(
    s,
    [RELAYS[0] + 15, -9, 4],
    [LAMP[0] - 7, LAMP[1] + 2, 1.5],
    [
      [RELAYS[0] + 22, -2, 0.5],
      [LAMP[0] - 12, -2, 0.5],
    ],
    "mid",
  );
  wire(s, [RELAYS[1] + 15, -9, 4], [RELAYS[1] + 22, -2, 0.5], [], "mid");
  wire(
    s,
    [LAMP[0] + 7, LAMP[1], 1.5],
    [40, -28, 1.2],
    [
      [LAMP[0] + 10, -16, 0.5],
      [44, -16, 0.5],
    ],
    "lo",
  );

  // Lamp: socket, bulb.
  s.cyl(LAMP[0], LAMP[1], 8, 0, 2, { tone: "lo" }, 6);
  s.cyl(LAMP[0], LAMP[1], 5.6, 2, 6, { tone: "mid" }, 28, 0.4);
  s.line(k.sideArc(LAMP[0], LAMP[1], 5.6, 5, P, 18), { tone: "faint" });
  s.group("lamp", () => {
    s.cyl(LAMP[0], LAMP[1], 5, 8, 7, { tone: "hi", crease: "lo" }, 32, 0.5);
    s.cyl(
      LAMP[0],
      LAMP[1],
      3.6,
      15,
      2.2,
      { tone: "hi", crease: "lo" },
      28,
      0.4,
    );
  });

  const inputs = (row: number) => [(row >> 1) & 1, row & 1];

  return {
    title: "Relay OR",
    hint: "Hover to press",
    label:
      "Boolean algebra in relays on a bench. Two push buttons, A and B, energise two relays whose contacts are wired in parallel to one lamp, so the lamp lights for A or B: when either armature pulls in.",
    svg: s.html(),
    rest: () => ({ t: 0, row: -1, pull: [0, 0], press: [0, 0] }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.row = calm ? 1 : Math.floor(st.t / DWELL) % 4;
      } else {
        st.t = 0;
        st.row = -1;
      }
      const want = st.row < 0 ? [0, 0] : inputs(st.row);
      let moving = on && !calm;
      st.press = st.press.map((at, i) => {
        const next = follow(at, want[i], dt, 0.05, calm);
        if (next !== want[i]) moving = true;
        return next;
      });
      // The armature lags the button: the coil's field has to build.
      st.pull = st.pull.map((at, i) => {
        const goal = st.press[i] > 0.8 ? 1 : 0;
        const next = follow(at, goal, dt, 0.06, calm);
        if (next !== goal) moving = true;
        return next;
      });
      return moving;
    },
    draw(st, find) {
      for (let i = 0; i < 2; i++) {
        setMove(find(`arm-${i}`), P, [0, 0, -st.pull[i] * 3.2]);
        setMove(find(`btn-${i}`), P, [0, 0, -st.press[i] * 1.8]);
      }
      setOn(find("lamp"), st.pull[0] > 0.9 || st.pull[1] > 0.9);
    },
    readout(st) {
      if (st.row < 0) return "2 relays · in parallel";
      const [a, b] = inputs(st.row);
      return `A ${a} · B ${b} → A + B = ${a | b}`;
    },
  };
}
