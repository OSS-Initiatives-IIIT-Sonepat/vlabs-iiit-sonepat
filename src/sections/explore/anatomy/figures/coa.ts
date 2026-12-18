// C.O.A. — fetch and decode as a pinned program drum. Each row of pins
// round the drum is one byte of program memory; each step the drum turns a
// quarter (the program counter advances), the comb's teeth ride up on the
// pins under them, and the instruction-register lamps copy that byte.

import {
  bench,
  boundsOf,
  drum,
  follow,
  k,
  labelPlate,
  ruler,
  setD,
  setMove,
  setOn,
  Sketch,
  view,
  viewer,
  type FigureDef,
  type Plan,
  type Point3,
} from "../figure-kit";

const PROGRAM = [
  { byte: 0x3e, text: "MVI A, 05h" },
  { byte: 0x05, text: "operand 05h" },
  { byte: 0x80, text: "ADD B" },
  { byte: 0x76, text: "HLT" },
];
const DWELL = 1.4;
const QUARTER = Math.PI / 2;

type State = { t: number; pc: number; turn: number };

export default function coa(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 48));
  const s = new Sketch(P);
  const AXIS_Z = 22;
  const R = 13;
  const lane = (b: number) => -46 + (7 - b) * 10;
  const eye = viewer(P);

  bench(s, plate);
  ruler(s, { x: -100, y: 28, w: 84, d: 6, r: 1 });
  labelPlate(s, { x: 72, y: -32, w: 30, d: 11, r: 1 });

  const standard = (x: number) => {
    s.slab(
      { x: x - 5, y: -11, w: 10, d: 22, r: 1.2 },
      0,
      4,
      { tone: "mid" },
      0.4,
    );
    s.slab(
      { x: x - 3, y: -7, w: 6, d: 14, r: 1 },
      4,
      AXIS_Z + 2,
      { tone: "mid" },
      0.4,
    );
    s.dots(
      [
        [x, -9, 4],
        [x, 9, 4],
      ],
      0.42,
      "mid",
    );
  };

  // Comb posts and bar, behind the drum.
  for (const x of [-60, 30]) s.cyl(x, -22, 2.6, 0, 42, { tone: "mid" }, 20);
  s.slab({ x: -64, y: -26, w: 98, d: 8, r: 1.4 }, 40, 4, { tone: "mid" }, 0.4);
  s.dots(
    [
      [-60, -22, 44],
      [30, -22, 44],
    ],
    0.45,
    "mid",
  );

  standard(-60);
  s.solid(drum(P, "x", -57, 31, 0, AXIS_Z, 2.4, 20), {
    tone: "mid",
    crease: "none",
  });

  // Drum body with a faint seam round each bit lane.
  s.solid(drum(P, "x", -52, 26, 0, AXIS_Z, R, 40), {
    tone: "hi",
    crease: "lo",
  });
  const seams: string[] = [];
  for (let b = 0; b < 8; b++) {
    for (const dx of [-4.2, 4.2]) {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const n: Point3 = [0, Math.cos(a), Math.sin(a)];
        if (n[1] * eye[1] + n[2] * eye[2] <= 0.02) continue;
        pts.push(
          s.at([lane(b) + dx, R * Math.cos(a), AXIS_Z + R * Math.sin(a)]),
        );
      }
      if (pts.length > 1) seams.push(k.pathOf(pts));
    }
  }
  s.line(seams.join(""), { tone: "faint" });

  /** Pins on the visible half of the drum, turned by `turn`. */
  const pinsAt = (turn: number) => {
    const out: string[] = [];
    PROGRAM.forEach(({ byte }, row) => {
      const a = Math.PI / 2 - row * QUARTER + turn;
      const ny = Math.cos(a);
      const nz = Math.sin(a);
      if (ny * eye[1] + nz * eye[2] <= 0.08) return;
      for (let b = 0; b < 8; b++) {
        if (!((byte >> b) & 1)) continue;
        out.push(
          k.segment(
            [lane(b), R * ny, AXIS_Z + R * nz],
            [lane(b), (R + 2.6) * ny, AXIS_Z + (R + 2.6) * nz],
            P,
          ),
        );
      }
    });
    return out.join("");
  };
  s.liveLine("pins", pinsAt(0), "hi", 1.8);

  standard(30);
  s.solid(drum(P, "x", 33, 40, 0, AXIS_Z, 4.4, 24), { tone: "mid" });
  s.dots([[40, 0, AXIS_Z]], 0.5, "hi");

  // Teeth over the drum's crown, one per bit lane.
  for (let b = 7; b >= 0; b--) {
    s.group(`tooth-${b}`, () => {
      s.slab(
        { x: lane(b) - 1.6, y: -18, w: 3.2, d: 18, r: 0.6 },
        40,
        1.4,
        { tone: "mid" },
        0.2,
        2,
      );
      s.slab(
        { x: lane(b) - 1.2, y: -1.6, w: 2.4, d: 3.2, r: 0.6 },
        AXIS_Z + R + 2.8,
        40 - AXIS_Z - R - 2.8,
        { tone: "mid" },
        0,
        1,
      );
    });
  }

  // Instruction register lamps.
  const strip: Plan = { x: -54, y: 18, w: 86, d: 9, r: 1.5 };
  s.slab(strip, 0, 3, { tone: "mid" }, 0.4);
  for (let b = 7; b >= 0; b--) {
    s.cyl(lane(b), strip.y + 4.5, 2.8, 3, 0.8, { tone: "lo" }, 20);
    s.group(`ir-${b}`, () =>
      s.cyl(
        lane(b),
        strip.y + 4.5,
        2.1,
        3.8,
        2.2,
        { tone: "hi", crease: "lo" },
        20,
        0.3,
      ),
    );
  }

  const settled = (st: State) => Math.abs(st.turn - st.pc * QUARTER) < 0.02;

  return {
    title: "Program drum",
    hint: "Hover to fetch",
    label:
      "Fetch and decode as a pinned program drum on a bench. Each ring of eight pin lanes round the drum is one byte of program memory: MVI A, 05h; then 05h; ADD B; HLT. Each step the drum turns a quarter, the comb's eight teeth ride up on the pins at the top, and eight lamps copy that byte into the instruction register.",
    svg: s.html(),
    rest: () => ({ t: 0, pc: 0, turn: 0 }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.pc = calm ? 2 : Math.floor(st.t / DWELL);
      } else {
        st.t = 0;
        st.pc = Math.round(st.turn / QUARTER / 4) * 4;
      }
      st.turn = follow(st.turn, st.pc * QUARTER, dt, 0.18, calm);
      return (on && !calm) || st.turn !== st.pc * QUARTER;
    },
    draw(st, find) {
      setD(find("pins"), pinsAt(st.turn));
      const byte = st.t > 0 && settled(st) ? PROGRAM[st.pc % 4].byte : -1;
      for (let b = 0; b < 8; b++) {
        const up = byte >= 0 && ((byte >> b) & 1) === 1;
        setMove(find(`tooth-${b}`), P, [0, 0, up ? 2.6 : 0]);
        setOn(find(`ir-${b}`), up);
      }
    },
    readout(st) {
      if (st.t === 0) return "4 bytes · 8 lanes";
      const { byte, text } = PROGRAM[st.pc % 4];
      return `PC ${st.pc % 4} · 0x${byte.toString(16).toUpperCase().padStart(2, "0")} · ${settled(st) ? text : "fetch"}`;
    },
  };
}
