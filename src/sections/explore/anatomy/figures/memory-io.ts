// Memory and I/O — a chest of eight drawers is a memory of eight bytes.
// The address knob picks a drawer; the drawer slides out, and its row of
// pegs (a peg for each 1 bit) is copied onto the eight data-bus lamps.

import {
  bench,
  boundsOf,
  follow,
  hull,
  k,
  knob,
  labelPlate,
  ruler,
  setD,
  setMove,
  setOn,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const MEMORY = [0x3e, 0x05, 0x80, 0x32, 0xa3, 0x5c, 0xff, 0x76];
const DWELL = 1.5; // s per address
const OUT = 26; // drawer travel

type State = { t: number; addr: number; open: number[]; knob: number };

export default function memoryIo(): FigureDef<State> {
  const plate: Plan = { x: -110, y: -42, w: 220, d: 84, r: 7 };
  const P = view(boundsOf(plate, 72, [[-46, 12 + OUT, 70]]));
  const s = new Sketch(P);
  const CASE: Plan = { x: -78, y: -30, w: 72, d: 42, r: 1.5 };
  const FRONT = CASE.y + CASE.d;
  const COL_W = 33;
  const ROW_H = 14;
  const BASE = 5;
  const TOP = BASE + 4 * ROW_H + 3;
  const cell = (addr: number) => ({ col: addr & 1, row: addr >> 1 });
  const drawerX = (col: number) => CASE.x + 2.5 + col * (COL_W + 1.5);
  const drawerZ = (row: number) => BASE + 1.5 + (3 - row) * ROW_H;

  bench(s, plate);
  ruler(s, { x: 4, y: 30, w: 92, d: 6, r: 1 });
  labelPlate(s, { x: -98, y: 24, w: 30, d: 11, r: 1 });

  // Carcass: plinth, case, crown, and the eight openings on its face.
  s.slab(k.insetPlan(CASE, 2), 0, BASE, { tone: "lo" }, 0.4);
  s.slab(CASE, BASE, TOP - BASE, { tone: "mid" }, 0.6, 4);
  s.slab(
    { x: CASE.x - 2, y: CASE.y - 2, w: CASE.w + 4, d: CASE.d + 4, r: 2 },
    TOP,
    3,
    { tone: "mid" },
    0.6,
  );
  s.line(k.planOutline(k.insetPlan(CASE, 3), TOP + 3, P, 4), { tone: "faint" });
  const openings: string[] = [];
  for (let addr = 0; addr < 8; addr++) {
    const { col, row } = cell(addr);
    const x0 = drawerX(col);
    const z0 = drawerZ(row);
    openings.push(
      k.pathOf(
        [
          s.at([x0, FRONT, z0]),
          s.at([x0 + COL_W, FRONT, z0]),
          s.at([x0 + COL_W, FRONT, z0 + ROW_H - 1.5]),
          s.at([x0, FRONT, z0 + ROW_H - 1.5]),
        ],
        true,
      ),
    );
  }
  s.add(`<path class="iso-shade" data-shade="0" d="${openings.join("")}"/>`);
  s.line(openings.join(""), { tone: "lo" });

  // Drawers. Each is clipped to what lies in front of its own opening, so
  // the box inside only shows once it slides out.
  s.open("drawers");
  for (let addr = 0; addr < 8; addr++) {
    const { col, row } = cell(addr);
    const x0 = drawerX(col);
    const z0 = drawerZ(row);
    const h = ROW_H - 1.5;
    const face = [
      s.at([x0, FRONT, z0]),
      s.at([x0 + COL_W, FRONT, z0]),
      s.at([x0 + COL_W, FRONT, z0 + h]),
      s.at([x0, FRONT, z0 + h]),
    ];
    const ahead = [
      [x0, z0],
      [x0 + COL_W, z0],
      [x0 + COL_W, z0 + h],
      [x0, z0 + h],
    ].map(([x, z]) => s.at([x, FRONT + 60, z]));
    const clip = k.pathOf(hull([...face, ...ahead]), true);
    s.add(`<clipPath id="mem-clip-${addr}"><path d="${clip}"/></clipPath>`);
    s.add(
      `<g clip-path="url(#mem-clip-${addr})"><g data-part="drawer-${addr}">`,
    );
    const depth = 34;
    const y0 = FRONT - depth;
    s.slab(
      { x: x0 + 0.4, y: y0, w: COL_W - 0.8, d: depth, r: 0.4 },
      z0,
      1,
      { tone: "lo" },
      0,
      1,
    );
    s.slab(
      { x: x0 + 0.4, y: y0, w: COL_W - 0.8, d: 1.2, r: 0.2 },
      z0 + 1,
      7,
      { tone: "mid" },
      0,
      1,
    );
    s.slab(
      { x: x0 + 0.4, y: y0, w: 1.2, d: depth, r: 0.2 },
      z0 + 1,
      7,
      { tone: "mid" },
      0,
      1,
    );
    const byte = MEMORY[addr];
    for (let bit = 7; bit >= 0; bit--) {
      const px = x0 + 4 + (7 - bit) * 3.6;
      s.line(k.ring(px, FRONT - 15, 1.2, z0 + 1, P, 10), { tone: "lo" });
      if ((byte >> bit) & 1)
        s.cyl(px, FRONT - 15, 1.1, z0 + 1, 6, { tone: "hi", crease: "lo" }, 12);
    }
    s.slab(
      { x: x0 + COL_W - 1.6, y: y0, w: 1.2, d: depth, r: 0.2 },
      z0 + 1,
      7,
      { tone: "mid" },
      0,
      1,
    );
    s.slab(
      { x: x0, y: FRONT - 1.4, w: COL_W, d: 2.4, r: 0.4 },
      z0,
      h,
      { tone: "mid" },
      0.4,
      2,
    );
    const cx = x0 + COL_W / 2;
    const fy = FRONT + 1;
    s.line(
      k.pathOf(
        [
          s.at([cx - 5, fy, z0 + h - 2]),
          s.at([cx + 5, fy, z0 + h - 2]),
          s.at([cx + 5, fy, z0 + h - 5]),
          s.at([cx - 5, fy, z0 + h - 5]),
        ],
        true,
      ),
      { tone: "faint" },
    );
    s.dots(
      [
        [cx - 6.4, fy, z0 + h - 3.5],
        [cx + 6.4, fy, z0 + h - 3.5],
      ],
      0.4,
      "mid",
    );
    s.slab(
      { x: cx - 6, y: fy, w: 1.6, d: 2.2, r: 0.3 },
      z0 + 2.4,
      2,
      { tone: "mid", crease: "none" },
      0,
      1,
    );
    s.slab(
      { x: cx + 4.4, y: fy, w: 1.6, d: 2.2, r: 0.3 },
      z0 + 2.4,
      2,
      { tone: "mid", crease: "none" },
      0,
      1,
    );
    s.slab(
      { x: cx - 6, y: fy + 2.2, w: 12, d: 1.4, r: 0.6 },
      z0 + 2.4,
      2,
      { tone: "hi", crease: "lo" },
      0,
      2,
    );
    s.add("</g></g>");
  }
  s.close();

  // Address knob with eight detents, and the data-bus lamps it reads into.
  const KNOB = [34, -8] as const;
  s.cyl(KNOB[0], KNOB[1], 15, 0, 2.4, { tone: "lo" }, 48, 0.4);
  const ticks = k.radialTicks(KNOB[0], KNOB[1], 14.4, 8, 1, 2.4, [2, 3], P);
  s.line(ticks.major, { tone: "mid" });
  knob(s, KNOB[0], KNOB[1], 2.4, 7.5, 5);
  const pointer = (a: number) => {
    const sx = Math.sin(a);
    const sy = -Math.cos(a);
    return k.lineOnTop(
      [KNOB[0] - sx * 2, KNOB[1] - sy * 2],
      [KNOB[0] + sx * 6.6, KNOB[1] + sy * 6.6],
      8.4,
      P,
    );
  };
  s.liveLine("pointer", pointer(0), "hi", 1.1);
  s.dots([[KNOB[0], KNOB[1], 8.4]], 0.5, "hi");

  const bus: Plan = { x: 6, y: 12, w: 92, d: 10, r: 1.5 };
  s.slab(bus, 0, 3, { tone: "mid" }, 0.4);
  for (let bit = 7; bit >= 0; bit--) {
    const x = bus.x + 7 + (7 - bit) * 11;
    s.cyl(x, bus.y + 5, 3, 3, 1, { tone: "lo" }, 20);
    s.group(`bit-${bit}`, () =>
      s.cyl(x, bus.y + 5, 2.2, 4, 2.2, { tone: "hi", crease: "lo" }, 20, 0.4),
    );
  }
  s.dots(
    [
      [bus.x + 2, bus.y + 2, 3],
      [bus.x + bus.w - 2, bus.y + 2, 3],
    ],
    0.42,
    "mid",
  );

  const angleOf = (addr: number) => (addr / 8) * Math.PI * 2;

  return {
    title: "Memory chest",
    hint: "Hover to read",
    label:
      "A chest of eight drawers on a bench is a memory of eight bytes. An address knob picks a drawer, the drawer slides out, and its row of pegs, one peg for each 1 bit, lights the eight data-bus lamps in front.",
    svg: s.html(),
    rest: () => ({ t: 0, addr: -1, open: Array(8).fill(0), knob: 0 }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.addr = Math.floor(st.t / DWELL) % 8;
      } else {
        st.t = 0;
        st.addr = -1;
      }
      let moving = on && !calm;
      st.open = st.open.map((at, addr) => {
        const want = addr === st.addr ? 1 : 0;
        const next = follow(at, want, dt, want ? 0.22 : 0.14, calm);
        if (next !== want) moving = true;
        return next;
      });
      const want = angleOf(Math.max(0, st.addr));
      st.knob = follow(st.knob, want, dt, 0.12, calm);
      if (st.knob !== want) moving = true;
      return moving;
    },
    draw(st, find) {
      for (let addr = 0; addr < 8; addr++)
        setMove(find(`drawer-${addr}`), P, [0, st.open[addr] * OUT, 0]);
      // The most open drawer paints last: it stands in front of the rest.
      const holder = find("drawers");
      if (holder) {
        const order = [...Array(8).keys()].sort(
          (a, b) => st.open[a] - st.open[b] || a - b,
        );
        const last =
          holder.lastElementChild?.firstElementChild?.getAttribute("data-part");
        if (last !== `drawer-${order[7]}`)
          for (const addr of order)
            holder.appendChild(find(`drawer-${addr}`)!.parentElement!);
      }
      setD(find("pointer"), pointer(st.knob));
      const shown =
        st.addr >= 0 && st.open[st.addr] > 0.85 ? MEMORY[st.addr] : -1;
      for (let bit = 0; bit < 8; bit++)
        setOn(find(`bit-${bit}`), shown >= 0 && ((shown >> bit) & 1) === 1);
    },
    readout(st) {
      if (st.addr < 0) return "8 × 8 bits";
      const hex = `0x${MEMORY[st.addr].toString(16).toUpperCase().padStart(2, "0")}`;
      return `addr ${st.addr} (${st.addr.toString(2).padStart(3, "0")}) · read ${st.open[st.addr] > 0.85 ? hex : "…"}`;
    },
  };
}
