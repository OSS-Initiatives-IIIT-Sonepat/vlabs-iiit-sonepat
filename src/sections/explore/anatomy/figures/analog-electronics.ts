// Analog Electronics — a half-wave rectifier with a reservoir capacitor,
// built as a hydraulic bench. A piston pump is the AC source, a check valve
// is the diode (it opens only when the pump leads the tank by its 0.7 V
// drop), and a tank with a float is the capacitor that holds the peak and
// sags between strokes.

import {
  bench,
  boundsOf,
  follow,
  k,
  labelPlate,
  ruler,
  screw,
  setD,
  setMove,
  setSolid,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const PEAK = 6; // V
const DROP = 0.7; // V, silicon diode
const PERIOD = 2.4; // s per cycle on screen (50 Hz slowed down)
const HOLD = 3; // s, RC of the reservoir, 1.25 periods

type State = { t: number; amp: number; vin: number; vout: number };

export default function analogElectronics(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 70, [[-62, 0, 86]]));
  const s = new Sketch(P);
  const RAIL = 7;
  const PUMP = [-62, 0] as const;
  const VALVE = [-4, 0] as const;
  const TANK = [58, 0] as const;

  bench(s, plate);
  ruler(s, { x: -66, y: 26, w: 100, d: 6, r: 1 });
  labelPlate(s, { x: -106, y: 23, w: 32, d: 11, r: 1 });

  // Manifold: one bored bar joins pump, valve and tank.
  const bar: Plan = { x: -96, y: -9, w: 192, d: 18, r: 2 };
  s.slab(
    bar,
    0,
    RAIL,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(bar, 3.5, P, 4), { tone: "faint" }),
    },
    0.6,
  );
  for (const x of [-88, -33, 23, 89]) screw(s, x, 0, RAIL);

  // Pump: barrel, bolted cap, gland, rod and grip.
  const [px, py] = PUMP;
  s.cyl(px, py, 15, RAIL, 2, { tone: "lo" }, 40);
  s.cyl(px, py, 12, RAIL + 2, 34, { tone: "mid" }, 40, 0.6);
  for (const z of [19, 32])
    s.line(k.sideArc(px, py, 12, z, P, 24), { tone: "faint" });
  s.cyl(px, py, 13.4, 43, 3, { tone: "mid" }, 40, 0.5);
  s.dots(
    [0, 1, 2, 3, 4, 5].map((i) => [
      px + Math.cos(i * 1.047) * 11,
      py + Math.sin(i * 1.047) * 11,
      46,
    ]),
    0.5,
    "mid",
  );
  s.cyl(px, py, 4.4, 46, 3, { tone: "mid" }, 6);
  s.line(k.ring(px, py, 2.8, 49, P, 16), { tone: "faint" });
  const rodAt = (vin: number) =>
    k.cylinder(px, py, 2.2, 49, 22 - vin * 1.6, P, 18);
  s.liveSolid("rod", rodAt(0), { tone: "hi", crease: "lo" });
  const GRIP = 49 + 22;
  s.group("grip", () => {
    s.cyl(px, py, 4.6, GRIP, 7, { tone: "mid" }, 28, 0.5);
    s.line(k.knurl(px, py, 4.6, GRIP, GRIP + 7, 26, P), { tone: "lo" });
    s.cyl(px, py, 2.4, GRIP + 7, 1, { tone: "mid" });
    s.dots([[px, py, GRIP + 8]], 0.5, "hi");
  });

  // Valve: the diode. A poppet lifts out of the bonnet while it conducts.
  const [vx] = VALVE;
  const body: Plan = { x: vx - 14, y: -11, w: 28, d: 22, r: 2.5 };
  s.slab(
    body,
    RAIL,
    15,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(body, 14, P, 4), { tone: "faint" }),
    },
    0.7,
  );
  const TOP = RAIL + 15;
  s.line(k.planOutline(k.insetPlan(body, 3.5), TOP, P, 4), { tone: "lo" });
  s.dots(
    k.corners(body, 1.9).map(([x, y]) => [x, y, TOP]),
    0.42,
    "mid",
  );
  s.text(
    k.topMatrix([vx, body.y + body.d - 2.2], TOP, P, "x"),
    "1N4007",
    2.5,
    "lo",
  );
  s.cyl(vx, 0, 6.4, TOP, 2, { tone: "lo" }, 32);
  s.cyl(vx, 0, 5.4, TOP + 2, 3, { tone: "mid" }, 6);
  s.cyl(vx, 0, 4.2, TOP + 5, 4, { tone: "mid" }, 28, 0.4);
  s.line(k.ring(vx, 0, 2.6, TOP + 9, P, 14), { tone: "faint" });
  const poppetAt = (open: number) =>
    k.cylinder(vx, 0, 2, TOP + 9, 1 + open * 7, P, 18);
  s.liveSolid("poppet", poppetAt(0), { tone: "hi", crease: "lo", lit: true });

  // Tank: the capacitor. The float rod stands as high as Vout.
  const [tx, ty] = TANK;
  s.cyl(tx, ty, 22, RAIL, 2, { tone: "lo" }, 48);
  s.cyl(tx, ty, 19, RAIL + 2, 46, { tone: "hi", crease: "lo" }, 48, 0.8);
  for (const z of [20, 44])
    s.line(k.sideArc(tx, ty, 19, z, P, 30), { tone: "faint" });
  s.cyl(tx, ty, 20, 55, 2.5, { tone: "mid" }, 48, 0.5);
  s.dots(
    Array.from({ length: 10 }, (_, i) => [
      tx + Math.cos(i * 0.628) * 17.6,
      ty + Math.sin(i * 0.628) * 17.6,
      57.5,
    ]),
    0.45,
    "mid",
  );
  s.cyl(tx - 10, ty - 7, 2.6, 57.5, 3, { tone: "mid" }, 20);
  s.line(k.knurl(tx - 10, ty - 7, 2.6, 57.5, 60.5, 14, P, 0.3), { tone: "lo" });
  s.cyl(tx, ty, 4.4, 57.5, 2.5, { tone: "mid" }, 6);
  s.line(k.ring(tx, ty, 2.6, 60, P, 14), { tone: "faint" });
  const floatAt = (vout: number) =>
    k.cylinder(tx, ty, 1.7, 60, 1 + vout * 3, P, 16);
  s.liveSolid("float", floatAt(0), { tone: "hi", crease: "lo" });

  // Sight gauge in front of the tank, joined by two bosses.
  for (const z of [11, 47])
    s.slab(
      { x: tx - 2.5, y: 17, w: 5, d: 5.4, r: 1 },
      z,
      5,
      { tone: "mid" },
      0.3,
    );
  const col: Plan = { x: tx - 6, y: 22, w: 12, d: 6, r: 1 };
  s.slab(col, 0, 58, { tone: "mid" }, 0.5);
  const FACE = col.y + col.d;
  const LOW = 6;
  const HIGH = 52;
  const win = (z0: number, z1: number) =>
    k.pathOf(
      [
        s.at([tx - 3.4, FACE, z0]),
        s.at([tx + 3.4, FACE, z0]),
        s.at([tx + 3.4, FACE, z1]),
        s.at([tx - 3.4, FACE, z1]),
      ],
      true,
    );
  const levelZ = (vout: number) =>
    LOW + (Math.max(0, vout) / PEAK) * (HIGH - LOW);
  s.add(
    `<path data-part="liquid" class="iso-shade" data-shade="0" d="${win(LOW, LOW)}"/>`,
  );
  s.line(win(LOW, HIGH), { tone: "lo" });
  const ticks: string[] = [];
  const major: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const z = LOW + (i / 12) * (HIGH - LOW);
    (i % 4 === 0 ? major : ticks).push(
      k.segment(
        [tx - 3.4, FACE, z],
        [tx - (i % 4 === 0 ? 0.6 : 1.8), FACE, z],
        P,
      ),
    );
  }
  s.line(ticks.join(""), { tone: "lo" }).line(major.join(""), { tone: "mid" });
  s.liveLine(
    "level",
    k.segment([tx - 3.4, FACE, LOW], [tx + 3.4, FACE, LOW], P),
    "lit",
    1.2,
  );
  s.dots(
    [
      [tx, FACE, 2.6],
      [tx, FACE, 55.4],
    ],
    0.45,
    "mid",
  );

  const conducting = (st: State) =>
    st.vin - DROP > st.vout - 0.02 && st.vin > DROP;

  return {
    title: "Half-wave rectifier",
    hint: "Hover to pump",
    label:
      "A hydraulic rectifier bench. A piston pump pushes and pulls like an alternating supply; a check valve marked 1N4007 opens only on the push stroke; a tank with a float holds the peak and sags slowly between strokes, as a reservoir capacitor does.",
    svg: s.html(),
    rest: () => ({ t: 0, amp: 0, vin: 0, vout: 0 }),
    step(st, dt, on, calm) {
      if (calm) {
        st.t = PERIOD / 4;
        st.amp = on ? 1 : 0;
        st.vin = PEAK * st.amp;
        st.vout = on ? PEAK - DROP : 0;
        return false;
      }
      st.amp = follow(st.amp, on ? 1 : 0, dt, 0.35);
      if (st.amp > 0) st.t += dt;
      st.vin = PEAK * st.amp * Math.sin((2 * Math.PI * st.t) / PERIOD);
      if (st.vin - DROP > st.vout)
        st.vout = follow(st.vout, st.vin - DROP, dt, 0.04);
      else st.vout *= Math.exp(-dt / (on ? HOLD : 0.45));
      if (!on && st.amp === 0 && st.vout < 0.01) {
        st.vout = 0;
        st.vin = 0;
        st.t = 0;
        return false;
      }
      return true;
    },
    draw(st, find) {
      setSolid(find("rod"), rodAt(st.vin));
      setMove(find("grip"), P, [0, 0, -st.vin * 1.6]);
      setSolid(
        find("poppet"),
        poppetAt(
          conducting(st)
            ? Math.min(1, (st.vin - DROP - st.vout + 0.4) / 1.4)
            : 0,
        ),
      );
      setSolid(find("float"), floatAt(st.vout));
      const z = levelZ(st.vout);
      setD(find("liquid"), win(LOW, z));
      setD(
        find("level"),
        k.segment([tx - 3.4, FACE, z], [tx + 3.4, FACE, z], P),
      );
    },
    readout(st) {
      if (st.amp === 0 && st.vout === 0)
        return `${PEAK.toFixed(1)} V peak · 0.7 V drop`;
      const sign = st.vin >= 0 ? "+" : "−";
      return `Vin ${sign}${Math.abs(st.vin).toFixed(1)} V · ${conducting(st) ? "on" : "off"} · Vout ${st.vout.toFixed(1)} V`;
    },
  };
}
