// Computer Networks — a router as a turntable. A packet rides in along
// the uplink chute and drops onto the table; the router reads its
// destination, turns the table's channel to the matching port, and the
// packet slides out to that port's bin with its TTL one lower.

import {
  bench,
  boundsOf,
  follow,
  k,
  labelPlate,
  ramp,
  setMove,
  setSolid,
  Sketch,
  turned,
  view,
  type FigureDef,
  type Plan,
  type Point3,
} from "../figure-kit";

const PORTS = [
  { port: 1, net: "10.0.1.0/24", angle: (55 * Math.PI) / 180 },
  { port: 2, net: "10.0.2.0/24", angle: 0 },
  { port: 3, net: "10.0.3.0/24", angle: (-55 * Math.PI) / 180 },
];
const PACKETS = [
  { dst: "10.0.3.7", port: 2 },
  { dst: "10.0.1.20", port: 0 },
  { dst: "10.0.2.9", port: 1 },
  { dst: "10.0.1.4", port: 0 },
];
const TRIP = 4.2;
const TTL = 64;

type State = { t: number; on: boolean; table: number };

export default function computerNetworks(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -44, w: 236, d: 88, r: 7 };
  const P = view(boundsOf(plate, 26));
  const s = new Sketch(P);
  const C = [-14, 0] as const;
  const TABLE = 9;
  const IN_Z = 17;
  const R0 = 30;
  const R1 = 52;
  const radial = (angle: number, r: number, z: number): Point3 => [
    C[0] + Math.cos(angle) * r,
    C[1] + Math.sin(angle) * r,
    z,
  ];

  bench(s, plate, { feet: 18, screws: 9 });
  labelPlate(s, { x: -106, y: 26, w: 30, d: 11, r: 1 });

  // Port chutes and bins, far to near.
  const chute = (angle: number) => {
    const floor = turned(
      { x: C[0] + R0, y: C[1] - 6, w: R1 - R0, d: 12, r: 1 },
      angle,
      C[0],
      C[1],
      2,
    );
    s.prism(floor, 0, 5, { tone: "mid" });
    for (const side of [-1, 1]) {
      const wall = turned(
        {
          x: C[0] + R0,
          y: C[1] + side * 5.4 - 0.7,
          w: R1 - R0,
          d: 1.4,
          r: 0.4,
        },
        angle,
        C[0],
        C[1],
        1,
      );
      s.prism(wall, 5, 2.4, { tone: "mid" });
    }
    const bin = turned(
      { x: C[0] + R1, y: C[1] - 9, w: 16, d: 18, r: 1.6 },
      angle,
      C[0],
      C[1],
      3,
    );
    s.prism(bin, 0, 2, { tone: "lo" });
    const [bx, by] = radial(angle, R1 + 8, 0);
    s.line(k.ring(bx, by, 5.4, 2, P, 24), { tone: "faint" });
  };
  const byFar = [...PORTS].sort(
    (a, b) =>
      k.depthOf(radial(a.angle, R1, 0), P) -
      k.depthOf(radial(b.angle, R1, 0), P),
  );
  byFar
    .filter(
      (p) =>
        k.depthOf(radial(p.angle, R1, 0), P) < k.depthOf([C[0], C[1], 0], P),
    )
    .forEach((p) => chute(p.angle));

  // Turntable: base ring with ticks, table, channel rails.
  s.cyl(C[0], C[1], 30, 0, 4, { tone: "lo" }, 72, 0.5);
  const ticks = k.radialTicks(C[0], C[1], 29.4, 72, 6, 4, [1.2, 2.6], P);
  s.line(ticks.minor, { tone: "lo" }).line(ticks.major, { tone: "mid" });
  s.cyl(C[0], C[1], 26, 4, 5, { tone: "mid" }, 72, 0.6);
  s.line(k.ring(C[0], C[1], 22, TABLE, P, 64), { tone: "faint" });
  const railAt = (angle: number, side: number) =>
    k.extrude(
      turned(
        { x: C[0] - 4, y: C[1] + side * 5.4 - 0.8, w: 29, d: 1.6, r: 0.5 },
        angle,
        C[0],
        C[1],
        1,
      ),
      TABLE,
      2.6,
      P,
    );
  const backAt = (angle: number) =>
    k.extrude(
      turned(
        { x: C[0] - 5.6, y: C[1] - 6.2, w: 1.6, d: 12.4, r: 0.5 },
        angle,
        C[0],
        C[1],
        1,
      ),
      TABLE,
      2.6,
      P,
    );
  s.liveSolid("rail-far", railAt(PORTS[1].angle, -1), {
    tone: "hi",
    crease: "lo",
  });
  s.liveSolid("back", backAt(PORTS[1].angle), { tone: "hi", crease: "lo" });
  s.liveSolid("rail-near", railAt(PORTS[1].angle, 1), {
    tone: "hi",
    crease: "lo",
  });

  byFar
    .filter(
      (p) =>
        k.depthOf(radial(p.angle, R1, 0), P) >= k.depthOf([C[0], C[1], 0], P),
    )
    .forEach((p) => chute(p.angle));

  // Uplink chute from the back left, on two posts, ending over the centre.
  for (const x of [-96, -60])
    s.slab(
      { x: x - 2, y: C[1] - 2, w: 4, d: 4, r: 1 },
      0,
      IN_Z - 2,
      { tone: "mid" },
      0.3,
    );
  s.slab(
    { x: -104, y: C[1] - 6, w: 104 + C[0] - 2, d: 12, r: 1 },
    IN_Z - 2,
    2,
    { tone: "mid" },
    0.3,
  );
  for (const side of [-1, 1])
    s.slab(
      {
        x: -104,
        y: C[1] + side * 5.4 - 0.7,
        w: 104 + C[0] - 2,
        d: 1.4,
        r: 0.4,
      },
      IN_Z,
      2.4,
      { tone: "mid" },
      0,
      1,
    );

  // The packet.
  s.add('<g data-part="packet" opacity="0">');
  s.cyl(0, 0, 4, 0, 3, { tone: "hi", lit: true }, 24, 0.5);
  s.line(k.ring(0, 0, 2.2, 3, P, 16), { tone: "lo" });
  s.add("</g>");

  const trip = (st: State) => {
    const n = Math.floor(st.t / TRIP);
    return { n, u: st.t - n * TRIP, packet: PACKETS[n % PACKETS.length] };
  };

  return {
    title: "Router",
    hint: "Hover to route",
    label:
      "A router as a turntable on a bench. Packets ride in along an uplink chute from the back and drop onto the table. The router reads each destination address, turns the table's channel to the port whose network matches, ports 1, 2 or 3, and the packet slides out to that port's bin with its time-to-live one lower.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false, table: PORTS[1].angle }),
    step(st, dt, on, calm) {
      st.on = on;
      if (on) st.t = calm ? 1.8 : st.t + dt;
      else st.t = 0;
      const { u, packet } = trip(st);
      const want =
        on && u > 1.1
          ? PORTS[packet.port].angle
          : on
            ? st.table
            : PORTS[1].angle;
      st.table = follow(st.table, want, dt, 0.16, calm);
      return (on && !calm) || st.table !== want;
    },
    draw(st, find) {
      const a = st.table;
      // The rail on the side facing the camera paints last.
      const near =
        Math.sin(((P.azimuth ?? 45) * Math.PI) / 180 - a) > 0 ? 1 : -1;
      setSolid(find("rail-far"), railAt(a, -near));
      setSolid(find("rail-near"), railAt(a, near));
      setSolid(find("back"), backAt(a));
      const node = find("packet");
      if (!node) return;
      if (!st.on) {
        node.setAttribute("opacity", "0");
        return;
      }
      const { u, packet } = trip(st);
      const out = PORTS[packet.port].angle;
      let at: Point3;
      let alpha = 1;
      if (u < 1) {
        const f = ramp(u, 0, 1);
        at = [-100 + (C[0] - 6 + 100) * f, C[1], IN_Z];
        alpha = ramp(u, 0, 0.2);
      } else if (u < 1.35) {
        const f = ramp(u, 1, 1.35);
        at = [C[0] - 6 + 6 * f, C[1], IN_Z + (TABLE - IN_Z) * f];
      } else if (u < 2.3) {
        at = [C[0], C[1], TABLE];
      } else if (u < 3.4) {
        const f = ramp(u, 2.3, 3.4);
        const r = (R1 + 8) * f;
        at = radial(
          out,
          r,
          r < 26 ? TABLE : r < R0 ? TABLE - ((r - 26) / 4) * 4 : 5,
        );
      } else {
        at = radial(out, R1 + 8, 5 - 3 * ramp(u, 3.4, 3.7));
        alpha = 1 - ramp(u, 3.7, 4.1);
      }
      node.setAttribute("opacity", alpha.toFixed(2));
      setMove(node, P, at);
    },
    readout(st) {
      if (!st.on) return "3 ports · /24 routes";
      const { u, packet } = trip(st);
      const port = PORTS[packet.port].port;
      if (u < 1.35) return `dst ${packet.dst} · TTL ${TTL}`;
      return `dst ${packet.dst} → port ${port} · TTL ${TTL - 1}`;
    },
  };
}
