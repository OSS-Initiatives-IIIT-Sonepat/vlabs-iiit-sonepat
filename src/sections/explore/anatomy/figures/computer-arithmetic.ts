// Computer Arithmetic — shift-and-add multiplication, 13 × 11, as a
// carriage over an accumulator. The carriage carries the multiplicand
// (1101) as four plungers; for each multiplier bit it shifts one place
// left, and where the bit is 1 it presses, adding into the eight
// accumulator cells.

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  ramp,
  ruler,
  setMove,
  setOn,
  setSolid,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const M = 13; // 1101
const Q = 11; // 1011
const STEP = 1.5;
const HOLD = 2;
const CYCLE = 4 * STEP + HOLD;

type State = { t: number; on: boolean };

const accAfter = (i: number) => (i < 0 ? 0 : M * (Q & ((1 << (i + 1)) - 1)));

export default function computerArithmetic(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 30));
  const s = new Sketch(P);
  const cellX = (i: number) => 40 - i * 12;
  const CELL_Y = 14;
  const BED = 4;

  bench(s, plate);
  ruler(s, { x: -70, y: 28, w: 120, d: 6, r: 1 });
  labelPlate(s, { x: 78, y: 20, w: 28, d: 11, r: 1 });

  // Rails and the carriage, behind the accumulator.
  for (const y of [-26, -12])
    s.slab({ x: -90, y, w: 150, d: 3, r: 1 }, 0, 3, { tone: "mid" }, 0.3);
  for (const x of [-94, 60])
    s.slab({ x, y: -28, w: 4, d: 19, r: 1 }, 0, 6, { tone: "mid" }, 0.4);
  s.open("carriage");
  const car: Plan = { x: cellX(3) - 8, y: -28, w: 3 * 12 + 16, d: 18, r: 1.6 };
  s.slab(car, 3, 4, { tone: "mid" }, 0.5);
  s.dots(
    k.corners(car, 2.4).map(([x, y]) => [x, y, 7]),
    0.42,
    "mid",
  );
  for (let i = 3; i >= 0; i--) {
    const x = cellX(i);
    s.slab(
      { x: x - 2, y: -24, w: 4, d: 6, r: 0.6 },
      7,
      12,
      { tone: "mid" },
      0.3,
      2,
    );
    s.slab(
      { x: x - 1.8, y: -22, w: 3.6, d: CELL_Y - 2 + 22 + 3, r: 0.6 },
      19,
      2,
      { tone: "mid" },
      0.2,
      2,
    );
    if ((M >> i) & 1)
      s.cyl(x, -21, 1.6, 21, 2, { tone: "hi", crease: "lo" }, 14);
  }
  s.close();

  // Accumulator bed and its eight cells.
  const bed: Plan = {
    x: cellX(7) - 8,
    y: CELL_Y - 8,
    w: 7 * 12 + 16,
    d: 16,
    r: 1.6,
  };
  s.slab(
    bed,
    0,
    BED,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(bed, 2, P, 4), { tone: "faint" }),
    },
    0.5,
  );
  const cellAt = (i: number, up: number) =>
    k.slabOf(
      { x: cellX(i) - 4.2, y: CELL_Y - 4.2, w: 8.4, d: 8.4, r: 0.8 },
      BED,
      1 + up * 4,
      P,
      2,
      0.3,
    );
  for (let i = 7; i >= 0; i--) {
    s.line(
      k.planOutline(
        { x: cellX(i) - 5, y: CELL_Y - 5, w: 10, d: 10, r: 1 },
        BED,
        P,
        2,
      ),
      { tone: "lo" },
    );
    s.liveSolid(`cell-${i}`, cellAt(i, 0), { tone: "hi", crease: "lo" });
  }

  // Plungers on the carriage arms, drawn over the bed.
  s.open("plungers");
  for (let i = 3; i >= 0; i--) {
    const x = cellX(i);
    if (!((M >> i) & 1)) continue;
    s.cyl(
      x,
      CELL_Y,
      2.6,
      13,
      6,
      { tone: "hi", crease: "lo", lit: true },
      18,
      0.3,
    );
  }
  s.close();

  // Multiplier register on the right, with a pointer at the current bit.
  const reg: Plan = { x: 72, y: -24, w: 36, d: 12, r: 1.4 };
  s.slab(reg, 0, 4, { tone: "mid" }, 0.4);
  for (let i = 0; i < 4; i++) {
    const x = reg.x + reg.w - 6 - i * 8;
    s.line(
      k.planOutline({ x: x - 3, y: reg.y + 3, w: 6, d: 6, r: 0.6 }, 4, P, 2),
      { tone: "lo" },
    );
    if ((Q >> i) & 1)
      s.slab(
        { x: x - 2.2, y: reg.y + 3.8, w: 4.4, d: 4.4, r: 0.4 },
        4,
        3,
        { tone: "hi", crease: "lo" },
        0.2,
        1,
      );
  }
  s.group("pointer", () =>
    s.slab(
      { x: reg.x + reg.w - 7.4, y: reg.y + reg.d + 1, w: 2.8, d: 3, r: 0.6 },
      0,
      2.4,
      { tone: "hi", lit: true },
      0,
      1,
    ),
  );

  const phase = (st: State) => {
    const u = st.on ? st.t % CYCLE : 0;
    const i = Math.min(3, Math.floor(u / STEP));
    const local = u - i * STEP;
    return { u, i, local, done: u >= 4 * STEP };
  };

  return {
    title: "Shift-and-add",
    hint: "Hover to multiply",
    label:
      "Shift-and-add multiplication of 13 by 11 on a bench. A carriage holds the multiplicand 1101 as plungers over an accumulator of eight cells. For each bit of the multiplier 1011, read right to left, the carriage shifts one place left and, where the bit is 1, presses to add; a raised cell is a 1. The accumulator ends at 143.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false }),
    step(st, dt, on, calm) {
      st.on = on;
      if (!on) {
        st.t = 0;
        return false;
      }
      st.t = calm ? 4 * STEP + 0.1 : st.t + dt;
      return !calm;
    },
    draw(st, find) {
      const { i, local, done } = phase(st);
      const shift = st.on ? (done ? 3 : i - 1 + ramp(local, 0, 0.35)) : 0;
      const press =
        st.on && !done && (Q >> i) & 1
          ? ramp(local, 0.45, 0.65) * (1 - ramp(local, 0.8, 1.05))
          : 0;
      const shown = !st.on
        ? 0
        : done
          ? accAfter(3)
          : local >= 0.62
            ? accAfter(i)
            : accAfter(i - 1);
      setMove(find("carriage"), P, [-Math.max(0, shift) * 12, 0, 0]);
      setMove(find("plungers"), P, [-Math.max(0, shift) * 12, 0, -press * 4]);
      for (let b = 0; b < 8; b++) {
        const node = find(`cell-${b}`);
        const up = (shown >> b) & 1;
        setSolid(node, cellAt(b, up));
        setOn(node, up === 1);
      }
      setMove(find("pointer"), P, [
        -(done ? 3 : Math.max(0, i - 1 + ramp(local, 0, 0.35))) * 8,
        0,
        0,
      ]);
    },
    readout(st) {
      if (!st.on) return "13 × 11 · 4 steps";
      const { i, local, done } = phase(st);
      const acc = done
        ? accAfter(3)
        : local >= 0.62
          ? accAfter(i)
          : accAfter(i - 1);
      const bits = acc.toString(2).padStart(8, "0");
      return done
        ? `= ${acc} · ${bits}`
        : `bit ${i} = ${(Q >> i) & 1} · acc ${bits}`;
    },
  };
}
