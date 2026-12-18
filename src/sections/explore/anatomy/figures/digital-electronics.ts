// Digital Electronics — an 8-to-1 multiplexer as a rotary selector. Three
// select toggles set S2 S1 S0; the wiper turns to that input stud, and the
// output lamp shows whatever the eight-way DIP switch puts on that input.

import {
  bench,
  boundsOf,
  follow,
  k,
  labelPlate,
  ruler,
  setMove,
  setOn,
  setSolid,
  Sketch,
  turned,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const DATA = [1, 0, 1, 1, 0, 0, 1, 0]; // I0..I7 on the DIP switch
const DWELL = 1.1;

type State = { t: number; sel: number; angle: number; toggles: number[] };

export default function digitalElectronics(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 26));
  const s = new Sketch(P);
  const C = [-34, -2] as const;
  const R = 22;
  const studAt = (i: number): [number, number] => {
    const a = (i / 8) * Math.PI * 2;
    return [C[0] + Math.sin(a) * R, C[1] - Math.cos(a) * R];
  };

  bench(s, plate);
  ruler(s, { x: -100, y: 28, w: 80, d: 6, r: 1 });
  labelPlate(s, { x: 72, y: 21, w: 30, d: 11, r: 1 });

  // Phenolic wafer on four standoffs.
  for (const [x, y] of s.byDepth(
    k.corners({ x: C[0] - 24, y: C[1] - 24, w: 48, d: 48, r: 0 }, 0),
  )) {
    s.cyl(x, y, 2.6, 0, 6, { tone: "mid" }, 6);
  }
  s.cyl(C[0], C[1], 30, 6, 3, { tone: "mid" }, 64, 0.6);
  const WAFER = 9;
  s.line(k.ring(C[0], C[1], 27, WAFER, P, 64), { tone: "faint" });
  const marks = k.radialTicks(
    C[0],
    C[1],
    29,
    8,
    1,
    WAFER,
    [1.6, 1.6],
    P,
    Math.PI / 8,
  );
  s.line(marks.major, { tone: "lo" });

  // Studs, far to near, each its own part so the picked one lights.
  const order = [...Array(8).keys()].sort(
    (a, b) => k.depthOf([...studAt(a), 0], P) - k.depthOf([...studAt(b), 0], P),
  );
  for (const i of order) {
    const [x, y] = studAt(i);
    s.group(`stud-${i}`, () => {
      s.cyl(x, y, 2.8, WAFER, 1, { tone: "lo" }, 18);
      s.cyl(x, y, 2, WAFER + 1, 3, { tone: "mid" }, 18, 0.3);
    });
  }

  // Wiper: hub, arm turned to the selected stud, contact shoe.
  s.cyl(C[0], C[1], 7, WAFER, 2, { tone: "lo" }, 32);
  const ARM = WAFER + 3.4;
  const armAt = (a: number) =>
    k.extrude(
      turned(
        { x: C[0] - 3, y: C[1] - R - 1.5, w: 6, d: R + 4, r: 2.6 },
        a,
        C[0],
        C[1],
        5,
      ),
      ARM,
      1.4,
      P,
    );
  s.liveSolid("arm", armAt(0), { tone: "hi", crease: "lo", lit: true });
  s.cyl(C[0], C[1], 5, ARM + 1.4, 4, { tone: "mid" }, 32, 0.5);
  s.line(k.knurl(C[0], C[1], 5, ARM + 1.4, ARM + 5.4, 28, P), { tone: "lo" });
  s.dots([[C[0], C[1], ARM + 5.4]], 0.5, "hi");

  // Select toggles S2 S1 S0 on a strip.
  const strip: Plan = { x: 14, y: 12, w: 44, d: 12, r: 1.5 };
  s.slab(strip, 0, 4, { tone: "mid" }, 0.5);
  [2, 1, 0].forEach((bit, i) => {
    const x = strip.x + 8 + i * 14;
    s.line(
      k.planOutline(
        { x: x - 4, y: strip.y + 4.6, w: 8, d: 2.8, r: 1.2 },
        4,
        P,
        3,
      ),
      { tone: "lo" },
    );
    s.group(`sel-${bit}`, () =>
      s.slab(
        { x: x - 4, y: strip.y + 4, w: 3, d: 4, r: 0.6 },
        4,
        3.4,
        { tone: "hi", crease: "lo" },
        0.3,
        2,
      ),
    );
  });

  // DIP switch holding I0..I7, and the output lamp.
  const dipPlan: Plan = { x: 14, y: -30, w: 52, d: 14, r: 1 };
  s.slab(dipPlan, 0, 5, { tone: "mid" }, 0.5);
  DATA.forEach((bit, i) => {
    const x = dipPlan.x + 4.5 + i * 6;
    s.line(
      k.planOutline(
        { x: x - 1.6, y: dipPlan.y + 3, w: 3.2, d: 8, r: 0.6 },
        5,
        P,
        2,
      ),
      { tone: "lo" },
    );
    s.slab(
      { x: x - 1.2, y: dipPlan.y + (bit ? 3.4 : 7.2), w: 2.4, d: 3.4, r: 0.4 },
      5,
      1.2,
      { tone: "hi", crease: "lo" },
      0,
      1,
    );
  });
  s.text(
    k.topMatrix([dipPlan.x + dipPlan.w / 2, dipPlan.y + 13.2], 5, P, "x"),
    "I0 · · · I7",
    2.2,
    "lo",
  );
  const LAMP = [88, -8] as const;
  s.cyl(LAMP[0], LAMP[1], 7, 0, 3, { tone: "mid" }, 6);
  s.cyl(LAMP[0], LAMP[1], 5.4, 3, 2, { tone: "lo" }, 28);
  s.group("lamp", () => {
    s.cyl(LAMP[0], LAMP[1], 4.6, 5, 6, { tone: "hi", crease: "lo" }, 28, 0.4);
    s.cyl(LAMP[0], LAMP[1], 3.4, 11, 1.6, { tone: "hi", crease: "lo" }, 24);
  });

  return {
    title: "8 : 1 selector",
    hint: "Hover to select",
    label:
      "An eight-to-one multiplexer as a rotary selector on a bench. Three select toggles set a 3-bit address, the wiper turns to that one of eight input studs, and the lamp shows the bit the DIP switch puts on that input.",
    svg: s.html(),
    rest: () => ({ t: 0, sel: -1, angle: 0, toggles: [0, 0, 0] }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.sel = calm ? 5 : Math.floor(st.t / DWELL) % 8;
      } else {
        st.t = 0;
        st.sel = -1;
      }
      const target = Math.max(0, st.sel);
      // Turn the short way round, wrapping past I7 → I0.
      let want = (target / 8) * Math.PI * 2;
      while (want - st.angle > Math.PI) want -= Math.PI * 2;
      while (st.angle - want > Math.PI) want += Math.PI * 2;
      st.angle = follow(st.angle, want, dt, 0.16, calm);
      let moving = st.angle !== want;
      st.toggles = st.toggles.map((at, bit) => {
        const goal = (target >> bit) & 1;
        const next = follow(at, goal, dt, 0.06, calm);
        if (next !== goal) moving = true;
        return next;
      });
      return (on && !calm) || moving;
    },
    draw(st, find) {
      setSolid(find("arm"), armAt(st.angle));
      for (let bit = 0; bit < 3; bit++)
        setMove(find(`sel-${bit}`), P, [st.toggles[bit] * 5, 0, 0]);
      const settled =
        st.sel >= 0 &&
        Math.abs(st.angle - (st.sel / 8) * Math.PI * 2) % (Math.PI * 2) < 0.05;
      for (let i = 0; i < 8; i++)
        setOn(find(`stud-${i}`), settled && i === st.sel);
      setOn(find("lamp"), settled && DATA[st.sel] === 1);
    },
    readout(st) {
      if (st.sel < 0) return "3 select · 8 inputs";
      return `S ${st.sel.toString(2).padStart(3, "0")} → I${st.sel} = ${DATA[st.sel]}`;
    },
  };
}
