// Programming Fundamentals — file I/O as a tape deck. The file is a tape;
// fread() pulls it past the head from the supply reel to the take-up reel,
// so the file position is how much tape has moved. Each pack's radius
// comes from its share of the tape's area, and the counter window shows
// the position in hex. At EOF the deck rewinds, as fseek(f, 0, SEEK_SET).

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  ruler,
  setD,
  setSolid,
  setText,
  Sketch,
  view,
  type FigureDef,
  type Flat,
  type Plan,
} from "../figure-kit";

const SIZE = 4096; // bytes
const READ = 768; // bytes per second on screen
const HUB = 7;
const FULL = 22;

type State = {
  pos: number;
  mode: "rest" | "read" | "eof" | "rewind";
  wait: number;
  spinL: number;
  spinR: number;
};

export default function programmingFundamentals(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 24));
  const s = new Sketch(P);
  const L = [-62, -8] as const;
  const R = [18, -8] as const;
  const DECK = 9;
  const T0 = DECK + 2;
  const T1 = T0 + 5;
  const G1 = [-40, 22] as const;
  const G2 = [-4, 22] as const;

  bench(s, plate);
  ruler(s, { x: 58, y: 26, w: 46, d: 6, r: 1 });
  labelPlate(s, { x: 74, y: -32, w: 30, d: 11, r: 1 });

  const deck: Plan = { x: -96, y: -36, w: 152, d: 68, r: 3 };
  s.slab(
    deck,
    0,
    DECK,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(deck, 4, P, 4), { tone: "faint" }),
    },
    0.8,
  );
  s.dots(
    k.corners(deck, 3).map(([x, y]) => [x, y, DECK]),
    0.45,
    "mid",
  );

  // Counter window and transport keys.
  const win: Plan = { x: 30, y: 18, w: 20, d: 9, r: 1 };
  s.slab(win, DECK, 0.6, { tone: "lo", crease: "none" }, 0, 2);
  s.line(k.planOutline(win, DECK + 0.6, P, 2), { tone: "lo" });
  s.liveText(
    "counter",
    k.topMatrix([win.x + win.w / 2, win.y + 6.4], DECK + 0.6, P, "x"),
    "0000",
    4,
    "hi",
  );
  for (let i = 0; i < 3; i++)
    s.slab(
      { x: 30 + i * 7, y: 6, w: 5.6, d: 7, r: 0.8 },
      DECK,
      2,
      { tone: "mid" },
      0.3,
      2,
    );

  const spokes = (c: readonly [number, number], a: number) =>
    [0, 1, 2]
      .map((i) => {
        const b = a + (i * Math.PI * 2) / 3;
        return k.lineOnTop(
          [c[0] + Math.cos(b) * 1.6, c[1] + Math.sin(b) * 1.6],
          [c[0] + Math.cos(b) * (HUB - 1), c[1] + Math.sin(b) * (HUB - 1)],
          T0 + 7,
          P,
        );
      })
      .join("");
  const reel = (c: readonly [number, number], name: string, r: number) => {
    s.cyl(c[0], c[1], 25, DECK, 2, { tone: "lo" }, 64, 0.4);
    s.line(k.ring(c[0], c[1], 23.4, DECK + 2, P, 64), { tone: "faint" });
    s.liveSolid(`${name}-pack`, k.cylinder(c[0], c[1], r, T0, 5, P, 56), {
      tone: "hi",
      crease: "lo",
    });
    s.cyl(c[0], c[1], HUB, T0, 7, { tone: "mid" }, 32, 0.5);
    s.liveLine(`${name}-spokes`, spokes(c, 0), "lo", 0.9);
    s.dots([[c[0], c[1], T0 + 7]], 0.55, "hi");
  };
  reel(L, "left", FULL);
  reel(R, "right", HUB);

  // Head, guides, capstan and pinch roller along the front.
  s.slab(
    { x: -30, y: 13, w: 16, d: 8, r: 1.2 },
    DECK,
    10,
    { tone: "mid" },
    0.5,
  );
  s.slab(
    { x: -23.5, y: 20.8, w: 3, d: 0.6, r: 0.2 },
    T0 + 0.5,
    4,
    { tone: "hi", lit: true },
    0,
    1,
  );
  for (const g of [G1, G2]) {
    s.cyl(g[0], g[1] - 3, 3, DECK, 1, { tone: "lo" }, 20);
    s.cyl(g[0], g[1] - 3, 1.8, DECK + 1, 9, { tone: "mid" }, 18);
  }
  s.cyl(4, 19, 1.4, DECK, 10, { tone: "mid" }, 14);
  s.cyl(4, 25.6, 3.6, DECK, 8, { tone: "lo" }, 24, 0.3);

  // Tape: a ribbon from pack to guide, across the head, to the other pack.
  const ribbon = (a: Flat, b: Flat) =>
    k.pathOf(
      [
        s.at([a[0], a[1], T0]),
        s.at([b[0], b[1], T0]),
        s.at([b[0], b[1], T1]),
        s.at([a[0], a[1], T1]),
      ],
      true,
    );
  const tangent = (
    c: readonly [number, number],
    r: number,
    g: readonly [number, number],
    side: 1 | -1,
  ): Flat => {
    const dx = g[0] - c[0];
    const dy = g[1] - c[1];
    const d = Math.hypot(dx, dy);
    const phi = Math.atan2(dy, dx) + side * Math.acos(Math.min(1, r / d));
    return [c[0] + Math.cos(phi) * r, c[1] + Math.sin(phi) * r];
  };
  const G1F: Flat = [G1[0], G1[1] - 1.2];
  const G2F: Flat = [G2[0], G2[1] - 1.2];
  const tape = (rl: number, rr: number) =>
    ribbon(tangent(L, rl, G1, 1), G1F) +
    ribbon(G1F, G2F) +
    ribbon(G2F, tangent(R, rr, G2, -1));
  s.add(
    `<path data-part="tape-fill" class="iso-shade" data-shade="1" d="${tape(FULL, HUB)}"/>`,
  );
  s.liveLine("tape", tape(FULL, HUB), "mid", 0.7);

  const radii = (pos: number) => {
    const f = pos / SIZE;
    return [
      Math.sqrt(HUB * HUB + (FULL * FULL - HUB * HUB) * (1 - f)),
      Math.sqrt(HUB * HUB + (FULL * FULL - HUB * HUB) * f),
    ];
  };

  return {
    title: "File as tape",
    hint: "Hover to fread",
    label:
      "File input and output as a tape deck on a bench. Reading pulls the tape past the head from the supply reel on the left to the take-up reel on the right, so the file position is how much tape has moved; a counter window shows it in hex. At the end of the file the deck rewinds to the start.",
    svg: s.html(),
    rest: () => ({ pos: 0, mode: "rest", wait: 0, spinL: 0, spinR: 0 }),
    step(st, dt, on, calm) {
      if (calm) {
        st.pos = on ? 1152 : 0;
        st.mode = on ? "read" : "rest";
        return false;
      }
      let rate = 0;
      if (on) {
        if (st.mode === "rest") st.mode = "read";
        if (st.mode === "read") {
          rate = READ;
          if (st.pos >= SIZE) {
            st.mode = "eof";
            st.wait = 0.9;
          }
        } else if (st.mode === "eof") {
          st.wait -= dt;
          if (st.wait <= 0) st.mode = "rewind";
        } else if (st.mode === "rewind") {
          rate = -SIZE * 1.2;
          if (st.pos <= 0) st.mode = "read";
        }
      } else {
        st.mode = st.pos > 0 ? "rewind" : "rest";
        if (st.mode === "rewind") rate = -SIZE * 1.2;
      }
      st.pos = Math.min(SIZE, Math.max(0, st.pos + rate * dt));
      if (!on && st.pos === 0) st.mode = "rest";
      const [rl, rr] = radii(st.pos);
      // Tape speed past the head, in world units, turns both reels.
      const v = (rate / SIZE) * ((Math.PI * (FULL * FULL - HUB * HUB)) / 40);
      st.spinL += (v / rl) * dt;
      st.spinR += (v / rr) * dt;
      return on || st.pos > 0;
    },
    draw(st, find) {
      const [rl, rr] = radii(st.pos);
      setSolid(find("left-pack"), k.cylinder(L[0], L[1], rl, T0, 5, P, 56));
      setSolid(find("right-pack"), k.cylinder(R[0], R[1], rr, T0, 5, P, 56));
      setD(find("left-spokes"), spokes(L, st.spinL));
      setD(find("right-spokes"), spokes(R, st.spinR));
      const t = tape(rl, rr);
      setD(find("tape-fill"), t);
      setD(find("tape"), t);
      setText(
        find("counter"),
        Math.round(st.pos).toString(16).toUpperCase().padStart(4, "0"),
      );
    },
    readout(st) {
      const hex = `0x${Math.round(st.pos).toString(16).toUpperCase().padStart(4, "0")}`;
      if (st.mode === "rest") return `file.dat · ${SIZE} B`;
      if (st.mode === "eof") return `EOF · ${SIZE} B read`;
      if (st.mode === "rewind") return `fseek · ${hex}`;
      return `fread · pos ${hex} · ${Math.round(st.pos)} B`;
    },
  };
}
