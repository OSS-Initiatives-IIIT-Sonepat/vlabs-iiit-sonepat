// Microprocessors and Microcontrollers — an 8085 in a ZIF socket under a
// gantry probe. Hovering walks the probe round all 40 pins in order, and
// the readout names each one, the way the lab walks the pinout.

import {
  bench,
  boundsOf,
  follow,
  k,
  labelPlate,
  screw,
  setMove,
  setOn,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

/** Intel 8085 pinout, pin 1 to pin 40. */
const PINS = [
  "X1 · crystal",
  "X2 · crystal",
  "RESET OUT",
  "SOD · serial out",
  "SID · serial in",
  "TRAP · NMI",
  "RST 7.5",
  "RST 6.5",
  "RST 5.5",
  "INTR",
  "INTA̅",
  "AD0",
  "AD1",
  "AD2",
  "AD3",
  "AD4",
  "AD5",
  "AD6",
  "AD7",
  "VSS · ground",
  "A8",
  "A9",
  "A10",
  "A11",
  "A12",
  "A13",
  "A14",
  "A15",
  "S0 · status",
  "ALE",
  "WR̅",
  "RD̅",
  "S1 · status",
  "IO/M̅",
  "READY",
  "RESET IN̅",
  "CLK OUT",
  "HLDA",
  "HOLD",
  "VCC · +5 V",
];

const DWELL = 0.55; // s per pin

type State = { t: number; on: boolean; pin: number; x: number; y: number };

export default function microprocessors(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 40));
  const s = new Sketch(P);
  const PITCH = 5;
  const CHIP: Plan = { x: -50, y: -13, w: 20 * PITCH, d: 26, r: 0.8 };
  const SEAT = 8;
  const NEAR = CHIP.y + CHIP.d + 0.9;
  const FAR = CHIP.y - 0.9;
  const PARK = 76;
  const pinX = (n: number) =>
    CHIP.x + PITCH / 2 + (n <= 20 ? n - 1 : 40 - n) * PITCH;
  const pinY = (n: number) => (n <= 20 ? NEAR : FAR);

  bench(s, plate);
  labelPlate(s, { x: 86, y: -14, w: 24, d: 12, r: 1 });

  // Rails for the gantry, with end stops.
  for (const y of [-33, 28]) {
    s.slab({ x: -96, y, w: 184, d: 5, r: 1 }, 0, 3, { tone: "mid" }, 0.4);
    for (const x of [-100, 88])
      s.slab({ x, y: y - 1.5, w: 4, d: 8, r: 1 }, 0, 6, { tone: "mid" }, 0.4);
    s.dots(
      [
        [-92, y + 2.5, 3],
        [84, y + 2.5, 3],
      ],
      0.42,
      "mid",
    );
  }

  // Crystal can and a decoupling capacitor beside pins 1–2 and 40.
  s.slab(
    { x: -84, y: 10, w: 13, d: 5, r: 2.4 },
    0,
    4.5,
    { tone: "mid" },
    0.4,
    6,
  );
  s.line(k.planOutline({ x: -83, y: 11, w: 11, d: 3, r: 1.4 }, 4.5, P, 6), {
    tone: "faint",
  });
  s.cyl(-78, -16, 3, 0, 7, { tone: "mid" }, 24, 0.4);
  s.line(k.sideArc(-78, -16, 3, 5.6, P, 14), { tone: "faint" });

  // The far gantry leg, behind the chip.
  const legFar = () => {
    s.slab({ x: -5, y: -35, w: 10, d: 9, r: 1 }, 3, 3, { tone: "mid" }, 0.4);
    s.slab(
      { x: -3.5, y: -33.5, w: 7, d: 6, r: 1 },
      6,
      22,
      { tone: "mid" },
      0.4,
    );
  };
  s.group("leg-far", legFar, k.translateAlong(P, [PARK, 0, 0]));

  // ZIF socket with its lever.
  const sock: Plan = { x: -62, y: -20, w: 124, d: 40, r: 2 };
  s.slab(
    sock,
    0,
    SEAT,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(sock, 3, P, 4), { tone: "faint" }),
    },
    0.6,
  );
  s.line(k.planOutline(k.insetPlan(sock, 2.4), SEAT, P, 4), { tone: "faint" });
  s.slab(
    { x: -58, y: 20, w: 70, d: 2.6, r: 1.2 },
    3,
    2.6,
    { tone: "mid" },
    0.3,
    3,
  );
  s.cyl(-60, 21.3, 2.4, 2.6, 3.6, { tone: "mid" }, 18);
  s.cyl(13, 21.3, 2, 3, 2.6, { tone: "mid" }, 18);

  // Chip: far legs, body, near legs. Each leg is its own part so the probed
  // one can light.
  const leg = (n: number) => {
    const x = pinX(n);
    const y = n <= 20 ? CHIP.y + CHIP.d : CHIP.y - 1.8;
    s.group(`pin-${n}`, () =>
      s.slab(
        { x: x - 0.8, y, w: 1.6, d: 1.8, r: 0.2 },
        SEAT,
        2.4,
        { tone: "lo", crease: "none" },
        0,
        1,
      ),
    );
  };
  for (let n = 40; n >= 21; n--) leg(n);
  s.slab(CHIP, SEAT + 0.8, 3.4, { tone: "hi", crease: "lo" }, 0.5, 2);
  const TOP = SEAT + 4.2;
  s.line(
    k.onTop(
      Array.from({ length: 9 }, (_, i) => {
        const a = -Math.PI / 2 + (i / 8) * Math.PI;
        return [
          CHIP.x + Math.cos(a) * 2.4,
          CHIP.y + CHIP.d / 2 + Math.sin(a) * 2.4,
        ] as [number, number];
      }),
      TOP,
      P,
    ),
    { tone: "lo" },
  );
  s.line(k.ring(CHIP.x + 4, CHIP.y + CHIP.d - 4, 1, TOP, P, 12), {
    tone: "lo",
  });
  s.text(
    k.topMatrix([CHIP.x + CHIP.w / 2, CHIP.y + CHIP.d / 2 + 1.6], TOP, P, "x"),
    "8085",
    4.4,
    "lo",
  );
  for (let n = 1; n <= 20; n++) leg(n);

  // Gantry beam and the probe head that rides it.
  const BEAM = 28;
  s.group(
    "beam",
    () => {
      s.slab(
        { x: -3, y: -35, w: 6, d: 69, r: 1 },
        BEAM,
        4,
        { tone: "mid" },
        0.4,
      );
      s.dots(
        [
          [0, -32, BEAM + 4],
          [0, 31, BEAM + 4],
        ],
        0.42,
        "mid",
      );
    },
    k.translateAlong(P, [PARK, 0, 0]),
  );
  s.group(
    "head",
    () => {
      s.cyl(
        0,
        0,
        0.7,
        SEAT + 2.6,
        BEAM - 4 - SEAT - 2.6,
        { tone: "hi", lit: true },
        12,
      );
      s.cyl(0, 0, 2, BEAM - 6, 2, { tone: "mid" }, 16);
      s.slab(
        { x: -5, y: -5, w: 10, d: 10, r: 1.4 },
        BEAM - 4,
        11,
        { tone: "mid" },
        0.5,
      );
      s.dots(
        [
          [3, 3, BEAM + 7],
          [-3, 3, BEAM + 7],
        ],
        0.42,
        "mid",
      );
      s.cyl(0, 5, 1.8, BEAM + 1, 3, { tone: "mid" }, 14);
    },
    k.translateAlong(P, [PARK, 0, 0]),
  );

  // The near gantry leg, in front of the chip.
  s.group(
    "leg-near",
    () => {
      s.slab({ x: -5, y: 26, w: 10, d: 9, r: 1 }, 3, 3, { tone: "mid" }, 0.4);
      s.slab(
        { x: -3.5, y: 27.5, w: 7, d: 6, r: 1 },
        6,
        22,
        { tone: "mid" },
        0.4,
      );
      screw(s, 0, 30.5, 28, 1.2);
    },
    k.translateAlong(P, [PARK, 0, 0]),
  );

  return {
    title: "8085 pinout",
    hint: "Hover to probe",
    label:
      "An Intel 8085 in a 40-pin ZIF socket on a bench, under a gantry probe on two rails. The probe steps from pin 1 round to pin 40 and lights the leg it touches.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false, pin: 0, x: PARK, y: 0 }),
    step(st, dt, on, calm) {
      st.on = on;
      if (on) {
        st.t += dt;
        st.pin = (Math.floor(st.t / DWELL) % 40) + 1;
      } else {
        st.t = 0;
        st.pin = 0;
      }
      const tx = st.pin ? pinX(st.pin) : PARK;
      const ty = st.pin ? pinY(st.pin) : 0;
      st.x = follow(st.x, tx, dt, 0.09, calm);
      st.y = follow(st.y, ty, dt, 0.12, calm);
      return (on && !calm) || st.x !== tx || st.y !== ty;
    },
    draw(st, find) {
      for (const part of ["leg-far", "beam", "leg-near"])
        setMove(find(part), P, [st.x, 0, 0]);
      setMove(find("head"), P, [st.x, st.y, 0]);
      for (let n = 1; n <= 40; n++)
        setOn(find(`pin-${n}`), st.pin === n && Math.abs(st.x - pinX(n)) < 0.6);
    },
    readout: (st) =>
      st.pin ? `pin ${st.pin} · ${PINS[st.pin - 1]}` : "40-pin DIP · 3.07 MHz",
  };
}
