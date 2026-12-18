// Combinational Logic — a 3-to-8 decoder as a mechanical code reader.
// Three code bars carry notches; bar j slides 2^j pitches when address bit
// j is 1. Eight feeler blades rest on the bars, and only the blade with a
// notch under it in all three bars drops: exactly one output, Y̅n, goes low.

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
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const PITCH = 12;
const SLOTS = 12;
const DWELL = 1.3;
const DROP = 4;

type State = { t: number; code: number; shift: number[]; drop: number[] };

export default function combinationalLogic(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 34), { azimuth: 66 });
  const s = new Sketch(P);
  const X0 = -64;
  const bladeX = (n: number) => X0 + n * PITCH;
  const BAR_Y = [-13, 0, 13];
  const BAR_Z = 10;
  const BAR_TOP = BAR_Z + 4;

  bench(s, plate);
  ruler(s, { x: -100, y: 28, w: 120, d: 6, r: 1 });
  labelPlate(s, { x: 72, y: 21, w: 30, d: 11, r: 1 });

  // End frames that carry the bars.
  const frame = (x: number) => {
    const plan: Plan = { x, y: -22, w: 8, d: 44, r: 1.2 };
    s.slab(plan, 0, BAR_TOP + 2, { tone: "mid" }, 0.5);
    for (const y of BAR_Y)
      s.line(k.ring(x + 4, y, 1.3, BAR_TOP + 2, P, 12), { tone: "lo" });
  };
  frame(X0 - 22);

  // Code bars: bar j has a notch at slot p wherever bit j of p is 0.
  const bars = [2, 1, 0];
  bars.forEach((j, row) => {
    const y = BAR_Y[row];
    s.group(`bar-${j}`, () => {
      const plan: Plan = {
        x: X0 - 6,
        y: y - 4,
        w: SLOTS * PITCH + 8,
        d: 8,
        r: 1,
      };
      s.slab(plan, BAR_Z, 4, { tone: "mid" }, 0.4, 2);
      const notches: string[] = [];
      for (let p = 0; p < SLOTS; p++) {
        if ((p >> j) & 1) continue;
        notches.push(
          k.planOutline(
            { x: X0 + p * PITCH - 2.4, y: y - 4, w: 4.8, d: 8, r: 0.4 },
            BAR_TOP,
            P,
            1,
          ),
        );
      }
      s.add(`<path class="iso-shade" data-shade="0" d="${notches.join("")}"/>`);
      s.line(notches.join(""), { tone: "lo" });
      s.cyl(
        plan.x + plan.w + 3,
        y,
        3.2,
        BAR_Z - 1,
        6,
        { tone: "mid" },
        24,
        0.4,
      );
      s.line(
        k.knurl(plan.x + plan.w + 3, y, 3.2, BAR_Z - 1, BAR_Z + 5, 18, P),
        { tone: "lo" },
      );
    });
  });

  // Guide comb behind the blade heads.
  s.slab(
    { x: X0 - 8, y: -24, w: 7 * PITCH + 16, d: 4, r: 1 },
    BAR_TOP + 12,
    3,
    { tone: "mid" },
    0.4,
  );
  for (const x of [X0 - 8, X0 + 7 * PITCH + 3])
    s.slab(
      { x, y: -24, w: 5, d: 4, r: 1 },
      0,
      BAR_TOP + 12,
      { tone: "mid" },
      0.4,
    );

  // Blades, left to right, each its own part.
  for (let n = 0; n < 8; n++) {
    const x = bladeX(n);
    s.group(`blade-${n}`, () => {
      s.slab(
        { x: x - 1, y: -19, w: 2, d: 38, r: 0.3 },
        BAR_TOP,
        8,
        { tone: "mid" },
        0,
        1,
      );
      s.dots([[x, 16, BAR_TOP + 6]], 0.45, "mid");
      s.slab(
        { x: x - 2.2, y: -6, w: 4.4, d: 12, r: 1 },
        BAR_TOP + 8,
        2.4,
        { tone: "mid" },
        0.3,
        2,
      );
    });
  }

  // The right frame.
  frame(X0 + 7 * PITCH + 10);
  s.text(
    k.topMatrix([X0 + 7 * PITCH + 30, 26], 0, P, "x"),
    "74HC138",
    2.6,
    "lo",
  );

  const settledOn = (st: State, n: number) =>
    st.code >= 0 &&
    n === st.code &&
    st.shift.every((v, j) => Math.abs(v - ((st.code >> j) & 1)) < 0.02);

  return {
    title: "3-to-8 decoder",
    hint: "Hover to decode",
    label:
      "A three-to-eight decoder built as a code reader. Three notched code bars slide by one, two and four pitches for address bits 0, 1 and 2. Eight feeler blades rest on the bars; only the blade that finds a notch under it in all three bars drops, so exactly one of the eight outputs is selected.",
    svg: s.html(),
    rest: () => ({ t: 0, code: -1, shift: [0, 0, 0], drop: Array(8).fill(0) }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.code = calm ? 3 : Math.floor(st.t / DWELL) % 8;
      } else {
        st.t = 0;
        st.code = -1;
      }
      let moving = on && !calm;
      st.shift = st.shift.map((at, j) => {
        const want = st.code < 0 ? 0 : (st.code >> j) & 1;
        const next = follow(at, want, dt, 0.14, calm);
        if (next !== want) moving = true;
        return next;
      });
      st.drop = st.drop.map((at, n) => {
        const want = settledOn(st, n) ? 1 : 0;
        const next = follow(at, want, dt, want ? 0.08 : 0.05, calm);
        if (next !== want) moving = true;
        return next;
      });
      return moving;
    },
    draw(st, find) {
      for (let j = 0; j < 3; j++)
        setMove(find(`bar-${j}`), P, [-st.shift[j] * (1 << j) * PITCH, 0, 0]);
      for (let n = 0; n < 8; n++) {
        const blade = find(`blade-${n}`);
        setMove(blade, P, [0, 0, -st.drop[n] * DROP]);
        setOn(blade, st.drop[n] > 0.6);
      }
    },
    readout(st) {
      if (st.code < 0) return "3 address · 8 outputs";
      return `A ${st.code.toString(2).padStart(3, "0")} → Y̅${st.code} low`;
    },
  };
}
