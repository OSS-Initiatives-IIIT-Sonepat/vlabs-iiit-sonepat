// Semiconductor Devices — a MOS capacitor lying on its side: metal gate,
// oxide, silicon. The band edges are engraved on the silicon and bend as the
// gate goes negative, until holes gather under the oxide.

import {
  bench,
  boundsOf,
  follow,
  k,
  labelPlate,
  ruler,
  setD,
  setOn,
  Sketch,
  terminal,
  view,
  type FigureDef,
  type Plan,
  type Plane,
} from "../figure-kit";

const HOLES = 5;

type State = { t: number; bend: number };

export default function semiconductorDevices(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -42, w: 236, d: 84, r: 7 };
  const P = view(boundsOf(plate, 24));
  const s = new Sketch(P);
  const TOP = 16;
  const gate: Plan = { x: -84, y: -30, w: 22, d: 52, r: 1.5 };
  const oxide: Plan = { x: -61, y: -30, w: 7, d: 52, r: 0.6 };
  const silicon: Plan = { x: -53, y: -30, w: 142, d: 52, r: 1.5 };

  bench(s, plate);
  ruler(s, { x: -53, y: 29, w: 100, d: 6, r: 1 });
  labelPlate(s, { x: 62, y: 27, w: 32, d: 11, r: 1 });
  terminal(s, -100, -4, 0);

  s.slab(gate, 0, TOP, { tone: "hi", crease: "lo" }, 0.8);
  s.slab(oxide, 0, TOP, { tone: "lo" }, 0.3);
  s.slab(silicon, 0, TOP, { tone: "mid" }, 0.8);

  // Bands: y on the face stands for energy, upwards to the back.
  const x0 = silicon.x + 2;
  const width = 58;
  const band = (y: number, bend: number) => {
    const w = width * Math.sqrt(Math.max(bend, 1e-4));
    const points: Plane[] = Array.from({ length: 41 }, (_, i) => {
      const x = (i / 40) * (silicon.w - 5);
      const left = Math.max(0, 1 - x / w);
      return [x0 + x, y - 17 * bend * left * left];
    });
    return k.pathOf(points.map(([x, y2]) => k.iso([x, y2, TOP + 0.1], P)));
  };
  s.liveLine("ec", band(-6, 0), "mid", 0.9);
  s.liveLine("ev", band(14, 0), "mid", 0.9);
  s.line(k.lineOnTop([x0, -1], [silicon.x + silicon.w - 3, -1], TOP, P), {
    tone: "lo",
  });

  for (let i = 0; i < HOLES; i++)
    s.group(`hole-${i}`, () =>
      s.cyl(x0 + 3, -21 + i * 9, 1.8, TOP, 1.6, { tone: "mid" }, 14, 0.2),
    );

  return {
    title: "MOS capacitor",
    hint: "Hover to bias the gate",
    label:
      "A MOS capacitor on a bench: a metal gate, a thin oxide and a block of silicon with the edges of its energy bands engraved on top. As the gate goes negative the bands bend up near the oxide and holes gather there.",
    svg: s.html(),
    rest: () => ({ t: 0, bend: 0 }),
    step(st, dt, on, calm) {
      st.t = on ? st.t + dt : 0;
      const want = on ? 1 : 0;
      st.bend = follow(st.bend, want, dt, on ? 0.8 : 0.25, calm);
      return st.bend !== want;
    },
    draw(st, find) {
      setD(find("ec"), band(-6, st.bend));
      setD(find("ev"), band(14, st.bend));
      for (let i = 0; i < HOLES; i++)
        setOn(find(`hole-${i}`), st.bend > 0.8 + i * 0.035);
    },
    readout(st) {
      if (st.t === 0) return "metal · oxide · n-silicon";
      return st.bend > 0.8 ? "inversion" : "depletion";
    },
  };
}
