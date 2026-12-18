// Embedded Systems — a microcontroller board driving a hobby servo. The
// board sends one pulse every 20 ms; the pulse's width, 1.0 to 2.0 ms,
// sets the horn's angle, 0 to 180°. The servo's own loop swings the horn
// to it, and the board's L LED flashes with every new command.

import {
  bench,
  boundsOf,
  dip,
  k,
  labelPlate,
  ruler,
  setOn,
  setSolid,
  Sketch,
  spring,
  turned,
  view,
  wire,
  type FigureDef,
  type Plan,
  type Spring,
} from "../figure-kit";

const ANGLES = [0, 90, 180, 90];
const DWELL = 1.35;
const FRAME = 20; // ms

type State = { t: number; cmd: number; horn: Spring; flash: number };

const pulseOf = (deg: number) => 1 + deg / 180;

export default function embeddedSystems(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 40));
  const s = new Sketch(P);
  const board: Plan = { x: -104, y: -28, w: 98, d: 56, r: 2.5 };
  const PCB = 6.6;
  const SPLINE = [50, -3] as const;
  const HORN_Z = 38;

  bench(s, plate);
  ruler(s, { x: 10, y: 27, w: 92, d: 6, r: 1 });
  labelPlate(s, { x: 76, y: -34, w: 28, d: 10, r: 1 });

  // Board on four standoffs.
  for (const [x, y] of s.byDepth(k.corners(board, 4.5)))
    s.cyl(x, y, 2.4, 0, 5, { tone: "mid" }, 6);
  s.slab(board, 5, 1.6, { tone: "mid" }, 0.3, 4);
  s.line(k.planOutline(k.insetPlan(board, 2), PCB, P, 4), { tone: "faint" });
  for (const [x, y] of k.corners(board, 4.5))
    s.line(k.ring(x, y, 1.6, PCB, P, 12), { tone: "lo" });

  // Header along the back edge, USB and power jack on the left edge.
  const header: Plan = { x: -72, y: -27, w: 60, d: 3.6, r: 0.4 };
  s.slab(header, PCB, 8, { tone: "lo" }, 0.2, 1);
  s.dots(
    Array.from(
      { length: 19 },
      (_, i) =>
        [header.x + 2 + i * 3.1, header.y + 1.8, PCB + 8] as [
          number,
          number,
          number,
        ],
    ),
    0.42,
    "hi",
  );
  s.slab(
    { x: -108, y: -22, w: 17, d: 13, r: 0.6 },
    PCB,
    10,
    { tone: "mid" },
    0.4,
    1,
  );
  s.line(
    k.planOutline({ x: -106, y: -20, w: 13, d: 9, r: 0.4 }, PCB + 10, P, 1),
    { tone: "faint" },
  );
  s.slab(
    { x: -107, y: 8, w: 14, d: 10, r: 1 },
    PCB,
    10,
    { tone: "lo" },
    0.4,
    2,
  );

  // MCU, crystal, reset button, LEDs.
  dip(s, { x: -78, y: -3, z: PCB, pins: 14, pitch: 3, wide: 8, label: "328P" });
  s.slab(
    { x: -70, y: 14, w: 9, d: 3.6, r: 1.8 },
    PCB,
    3.4,
    { tone: "mid" },
    0.3,
    4,
  );
  s.slab({ x: -44, y: 14, w: 6, d: 6, r: 0.6 }, PCB, 2, { tone: "lo" }, 0.2, 1);
  s.cyl(-41, 17, 1.8, PCB + 2, 1.4, { tone: "mid" }, 16);
  s.slab(
    { x: -30, y: 14, w: 3, d: 2, r: 0.3 },
    PCB,
    1.2,
    { tone: "mid" },
    0,
    1,
  );
  s.group("led", () =>
    s.slab(
      { x: -24, y: 14, w: 3, d: 2, r: 0.3 },
      PCB,
      1.2,
      { tone: "hi", crease: "lo" },
      0,
      1,
    ),
  );

  // Servo: body, mounting ears, cap, spline.
  const body: Plan = { x: 26, y: -14, w: 40, d: 22, r: 1.5 };
  s.halo(body, 0, 4);
  s.slab(
    body,
    0,
    32,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(body, 6, P, 4), { tone: "faint" }),
    },
    0.5,
  );
  const ears: Plan = { x: 18, y: -12, w: 56, d: 18, r: 1.2 };
  s.slab(ears, 24, 2.6, { tone: "mid" }, 0.3);
  for (const x of [21.5, 70.5])
    s.line(k.ring(x, -3, 1.5, 26.6, P, 12), { tone: "lo" });
  s.slab({ x: 27, y: -13, w: 38, d: 20, r: 1.5 }, 32, 3, { tone: "mid" }, 0.4);
  s.cyl(SPLINE[0], SPLINE[1], 6, 35, 1.4, { tone: "mid" }, 28);
  s.cyl(SPLINE[0], SPLINE[1], 3.4, 36.4, 1.6, { tone: "mid" }, 20);

  // The horn, turned to the servo's angle.
  const hornAt = (deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return k.extrude(
      turned(
        { x: SPLINE[0] - 16, y: SPLINE[1] - 2.8, w: 32, d: 5.6, r: 2.8 },
        a,
        SPLINE[0],
        SPLINE[1],
        5,
      ),
      HORN_Z,
      1.8,
      P,
    );
  };
  s.liveSolid("horn", hornAt(90), { tone: "hi", crease: "lo", lit: true });
  s.dots([[SPLINE[0], SPLINE[1], HORN_Z + 1.8]], 0.6, "hi");

  // Signal, power and ground from the header to the servo's lead.
  s.slab({ x: 32, y: 8, w: 10, d: 2.4, r: 0.4 }, 7, 5, { tone: "lo" }, 0, 1);
  (["hi", "mid", "lo"] as const).forEach((tone, i) => {
    const hx = -30 - i * 6;
    const lane = -32 - i * 2;
    const ex = 34 + i * 3;
    wire(
      s,
      [hx, -25.2, PCB + 8],
      [ex, 10.4, 9.5],
      [
        [hx, lane, 1.2],
        [12 - i * 2, lane, 0.6],
        [12 - i * 2, 16 + i * 2, 0.6],
        [ex, 16 + i * 2, 0.6],
      ],
      tone,
    );
  });

  return {
    title: "Servo PWM",
    hint: "Hover to drive",
    label:
      "A microcontroller board wired to a hobby servo on a bench. The board sends one pulse every 20 milliseconds; a 1.0 millisecond pulse turns the horn to 0 degrees, 1.5 to 90, 2.0 to 180. The servo swings its horn to each commanded angle in turn.",
    svg: s.html(),
    rest: () => ({ t: 0, cmd: 90, horn: { at: 90, rate: 0 }, flash: 0 }),
    step(st, dt, on, calm) {
      const prev = st.cmd;
      if (on) {
        st.t += dt;
        st.cmd = calm ? 180 : ANGLES[Math.floor(st.t / DWELL) % ANGLES.length];
      } else {
        st.t = 0;
        st.cmd = 90;
      }
      if (st.cmd !== prev) st.flash = 0.18;
      st.flash = Math.max(0, st.flash - dt);
      const settled = spring(st.horn, st.cmd, dt, 70, 13, calm);
      return (on && !calm) || !settled || st.flash > 0;
    },
    draw(st, find) {
      setSolid(find("horn"), hornAt(st.horn.at));
      setOn(find("led"), st.flash > 0);
    },
    readout(st) {
      if (st.t === 0) return `1.0–2.0 ms / ${FRAME} ms`;
      return `${pulseOf(st.cmd).toFixed(2)} ms → ${Math.round(st.horn.at)}°`;
    },
  };
}
