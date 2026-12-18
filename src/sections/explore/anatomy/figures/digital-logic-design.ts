// Digital Logic Design — a 4-bit serial-in shift register as a conveyor of
// cells. Each clock every puck (a 1 bit; an empty cell is a 0) steps one
// cell to the right, a new bit drops in from the hopper, and the bit in
// the last cell falls out into the tray.

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  ramp,
  ruler,
  setMove,
  setOn,
  Sketch,
  view,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const STREAM = [1, 0, 1, 1, 0, 0, 1, 0];
const PERIOD = 0.9;
const POOL = 6;
const CELL = 32;

type State = { t: number; on: boolean; fade: number };

export default function digitalLogicDesign(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 32));
  const s = new Sketch(P);
  const slotX = (slot: number) => -80 + slot * CELL;
  const BED = 5;

  bench(s, plate);
  ruler(s, { x: -60, y: 26, w: 120, d: 6, r: 1 });
  labelPlate(s, { x: -106, y: 21, w: 30, d: 11, r: 1 });

  // Hopper on two legs over slot 0.
  for (const y of [-12])
    s.slab(
      { x: slotX(0) - 2, y, w: 4, d: 4, r: 1 },
      0,
      22,
      { tone: "mid" },
      0.3,
    );

  // Bed with four cell seats, and the output tray.
  const bed: Plan = { x: -96, y: -10, w: 160, d: 20, r: 2 };
  s.slab(
    bed,
    0,
    BED,
    {
      tone: "mid",
      inner: k.lineSvg(k.sideSeam(bed, 2.5, P, 4), { tone: "faint" }),
    },
    0.5,
  );
  for (let slot = 1; slot <= 4; slot++) {
    s.add(
      `<path class="iso-shade" data-shade="1" d="${k.ring(slotX(slot), 0, 8.4, BED, P, 36)}"/>`,
    );
    s.line(k.ring(slotX(slot), 0, 8.4, BED, P, 36), { tone: "lo" });
    s.dots(
      [
        [slotX(slot) + 12, -7, BED],
        [slotX(slot) + 12, 7, BED],
      ],
      0.42,
      "mid",
    );
  }
  s.line(k.lineOnTop([bed.x, -9], [bed.x + bed.w, -9], BED, P), {
    tone: "faint",
  });
  s.line(k.lineOnTop([bed.x, 9], [bed.x + bed.w, 9], BED, P), {
    tone: "faint",
  });
  const tray: Plan = { x: 66, y: -14, w: 30, d: 28, r: 2 };
  s.slab(tray, 0, 2, { tone: "lo" }, 0.3);
  s.slab(
    { x: tray.x, y: tray.y, w: tray.w, d: 2, r: 0.5 },
    2,
    5,
    { tone: "mid" },
    0.3,
    1,
  );
  s.slab(
    { x: tray.x + tray.w - 2, y: tray.y, w: 2, d: tray.d, r: 0.5 },
    2,
    5,
    { tone: "mid" },
    0.3,
    1,
  );

  // Pucks: a pool reused as bits arrive.
  s.open("pucks");
  for (let i = 0; i < POOL; i++) {
    s.add(`<g data-part="puck-${i}" opacity="0">`);
    s.halo({ x: -6, y: -6, w: 12, d: 12, r: 6 }, BED, 2);
    s.cyl(0, 0, 7, BED, 4, { tone: "hi", crease: "lo" }, 36, 0.6);
    s.line(k.ring(0, 0, 4, BED + 4, P, 24), { tone: "faint" });
    s.add("</g>");
  }
  s.close();

  // Hopper body over the gap, front leg, and the clock lamp.
  s.cyl(slotX(0), 0, 9, 18, 12, { tone: "mid" }, 40, 0.5);
  s.line(k.ring(slotX(0), 0, 7.4, 30, P, 36), { tone: "lo" });
  s.slab(
    { x: slotX(0) - 2, y: 8, w: 4, d: 4, r: 1 },
    0,
    22,
    { tone: "mid" },
    0.3,
  );
  s.slab(
    { x: tray.x, y: tray.y + tray.d - 2, w: tray.w, d: 2, r: 0.5 },
    2,
    5,
    { tone: "mid" },
    0.3,
    1,
  );
  s.cyl(slotX(0), 20, 3, 0, 1, { tone: "lo" }, 20);
  s.group("clk", () =>
    s.cyl(slotX(0), 20, 2.2, 1, 2.4, { tone: "hi", crease: "lo" }, 20, 0.4),
  );

  /** Slot of the bit that entered at clock k, at time t (fractional). */
  const where = (t: number, k: number) => {
    const c = Math.floor(t / PERIOD);
    const move = ramp((t % PERIOD) / PERIOD, 0, 0.32);
    return c - k + move;
  };

  const register = (t: number) => {
    const c = Math.floor(t / PERIOD);
    return [1, 2, 3, 4].map((slot) =>
      c + 1 - slot >= 0 ? STREAM[(c + 1 - slot) % STREAM.length] : 0,
    );
  };

  return {
    title: "Shift register",
    hint: "Hover to clock",
    label:
      "A four-bit serial-in shift register as a conveyor of four cells on a bench. A puck is a 1 and an empty cell a 0. Each clock every puck steps one cell to the right, a new bit drops from the hopper on the left, and the last bit falls into the tray.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false, fade: 0 }),
    step(st, dt, on, calm) {
      st.on = on;
      if (on) st.t = calm ? 4 * PERIOD + PERIOD * 0.5 : st.t + dt;
      st.fade = on ? 1 : Math.max(0, st.fade - dt * 4);
      if (!on && st.fade === 0) st.t = 0;
      return (on && !calm) || (!on && st.fade > 0);
    },
    draw(st, find) {
      const c = Math.floor(st.t / PERIOD);
      const holder = find("pucks");
      const shown: { node: Element; x: number }[] = [];
      for (let i = 0; i < POOL; i++) {
        const node = find(`puck-${i}`);
        if (!node) continue;
        // Pool slot i holds the bit that entered at the clock k ≡ i (mod POOL).
        const kk = c - ((((c - i) % POOL) + POOL) % POOL);
        const bit = kk >= 0 && st.t > 0 ? STREAM[kk % STREAM.length] : 0;
        const slot = where(st.t, kk);
        let alpha = bit ? 1 : 0;
        let z = 0;
        if (slot < 0) alpha = 0;
        else if (slot < 1) {
          alpha *= ramp(slot, 0, 0.5);
          z = 8 * (1 - slot);
        } else if (slot > 4) {
          z = -2 * ramp(slot, 4.6, 5);
          alpha *= 1 - ramp(slot, 4.9, 5);
        }
        const x = slotX(Math.max(0, Math.min(5, slot)));
        node.setAttribute("opacity", (alpha * st.fade).toFixed(2));
        setMove(node, P, [x, 0, z]);
        shown.push({ node, x });
      }
      shown.sort((a, b) => a.x - b.x);
      if (holder && shown.some(({ node }, i) => holder.children[i] !== node))
        shown.forEach(({ node }) => holder.appendChild(node));
      setOn(find("clk"), st.on && (st.t % PERIOD) / PERIOD < 0.2);
    },
    readout(st) {
      if (!st.on) return "4 bits · serial in";
      const c = Math.floor(st.t / PERIOD);
      const q = register(st.t);
      const out = c - 4 >= 0 ? STREAM[(c - 4) % STREAM.length] : 0;
      return `in ${STREAM[c % STREAM.length]} · Q ${q.join("")} · out ${out}`;
    },
  };
}
