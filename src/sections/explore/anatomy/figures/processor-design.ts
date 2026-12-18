// Processor Design — a five-stage pipeline as an assembly line. Five
// press stations (fetch, decode, execute, memory, write-back) stand over a
// belt; every clock each instruction tray moves on one station and every
// occupied station stamps at once, so once the line is full one
// instruction finishes per cycle and CPI falls toward 1.

import {
  bench,
  boundsOf,
  drum,
  k,
  labelPlate,
  ramp,
  ruler,
  setD,
  setMove,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const PERIOD = 1.1;
const POOL = 6;
const STAGES = ["IF", "ID", "EX", "MEM", "WB"];

type State = { t: number; on: boolean };

export default function processorDesign(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 40));
  const s = new Sketch(P);
  const sx = (j: number) => -76 + j * 38;
  const BELT = 7;
  const PITCH = 9;

  bench(s, plate);
  ruler(s, { x: -70, y: 27, w: 140, d: 6, r: 1 });
  labelPlate(s, { x: 78, y: 18, w: 28, d: 11, r: 1 });

  // Station posts behind the belt.
  for (let j = 0; j < 5; j++) {
    s.slab(
      { x: sx(j) - 5, y: -28, w: 10, d: 10, r: 1.2 },
      0,
      3,
      { tone: "lo" },
      0.4,
    );
    s.cyl(sx(j), -23, 3, 3, 33, { tone: "mid" }, 22);
    s.line(k.sideArc(sx(j), -23, 3, 16, P, 14), { tone: "faint" });
  }

  // Belt on its frame, rollers at both ends, cleats that move.
  for (const x of [-100, 96])
    s.slab({ x, y: -11, w: 4, d: 22, r: 0.8 }, 0, 5, { tone: "mid" }, 0.3);
  s.solid(drum(P, "y", -10, 10, -104, 5, 3, 20), { tone: "mid" });
  s.slab(
    { x: -104, y: -9, w: 208, d: 18, r: 3 },
    3,
    4,
    { tone: "mid" },
    0.4,
    6,
  );
  const cleats = (offset: number) => {
    const out: string[] = [];
    for (let x = -102 + (offset % PITCH); x < 102; x += PITCH)
      out.push(k.lineOnTop([x, -9], [x, 9], BELT, P));
    return out.join("");
  };
  s.liveLine("cleats", cleats(0), "faint", 0.7);
  s.solid(drum(P, "y", -10, 10, 104, 5, 3, 20), { tone: "mid" });

  // Trays: a pool of six, reused as instructions enter.
  s.open("trays");
  for (let i = 0; i < POOL; i++) {
    s.add(`<g data-part="tray-${i}" opacity="0">`);
    const tray = { x: -8, y: -7, w: 16, d: 14, r: 2.4 };
    s.slab(tray, BELT, 4, { tone: "hi", crease: "lo" }, 0.5, 4);
    s.line(k.planOutline(k.insetPlan(tray, 2.2), BELT + 4, P, 4), {
      tone: "faint",
    });
    s.slab(
      { x: -3, y: -3, w: 6, d: 6, r: 1 },
      BELT + 4,
      1.6,
      { tone: "hi", crease: "lo" },
      0.2,
      2,
    );
    s.add("</g>");
  }
  s.close();

  // Arms and press heads over the belt.
  for (let j = 0; j < 5; j++) {
    s.slab(
      { x: sx(j) - 3, y: -26, w: 6, d: 26, r: 1 },
      34,
      4,
      { tone: "mid" },
      0.4,
    );
    s.dots(
      [
        [sx(j), -23, 38],
        [sx(j), -3, 38],
      ],
      0.42,
      "mid",
    );
    s.cyl(sx(j), 0, 4, 30, 4, { tone: "mid" }, 24, 0.4);
    s.group(`head-${j}`, () => {
      s.cyl(sx(j), 0, 1.6, 22, 8, { tone: "mid", crease: "none" }, 14);
      s.cyl(
        sx(j),
        0,
        5,
        18,
        4,
        { tone: "hi", crease: "lo", lit: j === 2 },
        28,
        0.5,
      );
    });
  }

  const clock = (st: State) => Math.floor(st.t / PERIOD);

  return {
    title: "5-stage pipeline",
    hint: "Hover to clock",
    label:
      "A five-stage instruction pipeline as an assembly line on a bench: five press stations for fetch, decode, execute, memory and write-back stand over a belt. Each clock every instruction tray moves on one station and every occupied station stamps at once, so once the line is full one instruction completes per cycle.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false }),
    step(st, dt, on, calm) {
      st.on = on;
      if (!on) {
        st.t = 0;
        return false;
      }
      st.t = calm ? 6.5 * PERIOD : st.t + dt;
      return !calm;
    },
    draw(st, find) {
      const c = clock(st);
      const u = (st.t % PERIOD) / PERIOD;
      const move = ramp(u, 0, 0.32);
      const holder = find("trays");
      const nodes: { node: Element; x: number }[] = [];
      for (let i = 0; i < POOL; i++) {
        const node = find(`tray-${i}`);
        if (!node) continue;
        const kk = c - ((((c - i) % POOL) + POOL) % POOL);
        const stage = c - kk - 1 + move;
        let alpha = st.on && kk >= 0 ? 1 : 0;
        if (stage < 0) alpha *= ramp(stage, -1, -0.4);
        if (stage > 4) alpha *= 1 - ramp(stage, 4.2, 4.9);
        const x =
          stage < 0
            ? sx(0) - 26 * -stage
            : sx(Math.min(stage, 4)) + Math.max(0, stage - 4) * 26;
        node.setAttribute("opacity", alpha.toFixed(2));
        setMove(node, P, [x, 0, 0]);
        nodes.push({ node, x });
      }
      nodes.sort((a, b) => a.x - b.x);
      if (holder && nodes.some(({ node }, i) => holder.children[i] !== node))
        nodes.forEach(({ node }) => holder.appendChild(node));
      const stamp = ramp(u, 0.42, 0.56) * (1 - ramp(u, 0.7, 0.9));
      for (let j = 0; j < 5; j++) {
        const busy = st.on && c - 1 - j >= 0;
        setMove(find(`head-${j}`), P, [0, 0, busy ? -stamp * 6 : 0]);
      }
      setD(find("cleats"), cleats(st.on ? (c - 1 + move) * 38 : 0));
    },
    readout(st) {
      if (!st.on) return STAGES.join(" · ");
      const c = clock(st);
      const inFlight = Math.min(5, Math.max(0, c));
      const done = Math.max(0, c - 5);
      return done
        ? `cycle ${c} · ${inFlight} in flight · CPI ${((done + 4) / done).toFixed(2)}`
        : `cycle ${c} · ${inFlight} in flight · filling`;
    },
  };
}
